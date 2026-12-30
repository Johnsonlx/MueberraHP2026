"use server";
import { createHmac, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { buildSnapshot, isCustom, isFixed, itemTitle, KINDS, type ItemData, type Kind } from "@/config/content";
import { isLang, LANGS } from "@/config/languages";
import { isReserved } from "@/config/routes";
import { SETTINGS } from "@/config/settings";
import type { AdminKey } from "@/i18n/admin";
import { requireAction, type Role } from "@/server/auth";
import { ui } from "@/server/admin-data";
import { requireSecret, SITE_URL } from "@/server/env";
import { processImage } from "@/server/images";
import { cleanData, isHttpUrl } from "@/server/sanitize";
import { serviceClient, userClient } from "@/server/supabase";

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: AdminKey; detail?: string };
const fail = (error: AdminKey, detail?: string): { ok: false; error: AdminKey; detail?: string } => ({ ok: false, error, detail });
const uuid = z.uuid();
const refreshSite = () => revalidatePath("/", "layout");

/** Einheitliche Fehlerbehandlung: interne Meldungen bleiben im Serverprotokoll. */
async function run<T extends object>(fn: () => Promise<Result<T>>): Promise<Result<T>> {
  try { return await fn(); } catch (e) {
    const m = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
    if (m.includes("VERSION_CONFLICT")) return fail("eConflict");
    if (m.includes("published_slug_")) return fail("eSlug");
    if (m.includes("LAST_ADMIN")) return fail("lastAdmin");
    if (m.includes("FORBIDDEN") || m.includes("row-level security") || m.includes("permission denied")) return fail("eForbidden");
    console.error("Adminaktion:", m);
    return fail("eServer");
  }
}
const check = <T,>(r: { data: T; error: { message: string } | null }): T => { if (r.error) throw new Error(r.error.message); return r.data; };

// ───────────────────────── Anmeldung ─────────────────────────
async function limited(scope: string, id: string, max: number) {
  const key = `${scope}:` + createHmac("sha256", requireSecret("RATE_LIMIT_SECRET")).update(id.toLowerCase()).digest("hex");
  return check(await serviceClient().rpc("hit_rate_limit", { p_key: key, p_max: max, p_seconds: 900 })) === false;
}
export async function login(_: { error?: AdminKey }, form: FormData): Promise<{ error?: AdminKey }> {
  const email = String(form.get("email") ?? "").trim(); const password = String(form.get("password") ?? "");
  const h = await headers(); const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  try { if (await limited("login-ip", ip, 20) || await limited("login-mail", email, 8)) return { error: "loginLimit" }; } catch (e) { console.error("Login:", e); return { error: "eServer" }; }
  const db = await userClient();
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "loginFailed" };
  const { data: p } = await db.from("profiles").select("active").eq("id", data.user.id).maybeSingle();
  if (!p?.active) { await db.auth.signOut(); return { error: "loginFailed" }; }
  await db.rpc("log_own", { p_action: "login", p_entity: "session", p_id: data.user.id });
  redirect("/admin");
}
export async function logout() { const db = await userClient(); await db.auth.signOut({ scope: "local" }); redirect("/admin/login"); }
const checkPassword = (a: string, b: string): AdminKey | null => (a.length < 12 ? "passwordShort" : a !== b ? "passwordMismatch" : null);

/** Einrichtungslink einlösen. Der Token wird erst beim Absenden verbraucht, nicht schon beim Öffnen. */
export async function setFirstPassword(_: { error?: AdminKey }, form: FormData): Promise<{ error?: AdminKey }> {
  const a = String(form.get("password") ?? ""); const bad = checkPassword(a, String(form.get("repeat") ?? ""));
  if (bad) return { error: bad };
  const db = await userClient();
  const { error } = await db.auth.verifyOtp({ token_hash: String(form.get("token") ?? ""), type: "recovery" });
  if (error) return { error: "linkInvalid" };
  const r = await db.auth.updateUser({ password: a });
  if (r.error && r.error.code !== "same_password") { console.error("Passwort:", r.error.message); return { error: "eServer" }; }
  redirect("/admin");
}
export async function changePassword(current: string, next: string, repeat: string): Promise<Result> {
  return run(async () => {
    const { db, staff } = await requireAction();
    const bad = checkPassword(next, repeat); if (bad) return fail(bad);
    if (await limited("login-mail", staff.email, 8)) return fail("loginLimit");
    if ((await db.auth.signInWithPassword({ email: staff.email, password: current })).error) return fail("passwordWrong");
    const { error } = await db.auth.updateUser({ password: next }); if (error && error.code !== "same_password") throw error;
    await db.auth.signOut({ scope: "others" });
    return { ok: true };
  });
}

export async function setUiLang(lang: string) {
  if (!isLang(lang)) return;
  (await cookies()).set("mn_admin_lang", lang, { httpOnly: true, sameSite: "lax", secure: SITE_URL.startsWith("https"), path: "/admin", maxAge: 31536000 });
  revalidatePath("/admin", "layout");
}

// ───────────────────────── Inhalte ─────────────────────────
export async function createItem(kind: string): Promise<Result<{ id: string }>> {
  return run(async () => {
    const { db } = await requireAction("edit");
    const k = z.enum(KINDS).parse(kind); const page = k === "page";
    const { data: last } = await db.from("content_items").select("sort").eq("kind", k).order("sort", { ascending: false }).limit(1).maybeSingle();
    const row = check(await db.from("content_items").insert({ kind: k, ...(page ? { key: `x-${randomUUID().slice(0, 8)}` } : {}), sort: (last?.sort ?? 0) + 1, data: { shared: page ? { place: "menu" } : {}, tr: {}, en: {}, de: {} } }).select("id").single());
    return { ok: true, id: row!.id as string };
  });
}
/** Feste Seiten lassen sich weder ausblenden noch löschen, selbst angelegte schon. */
const NOT_FIXED = "kind.neq.page,key.like.x-*";
async function loadItem(db: Awaited<ReturnType<typeof requireAction>>["db"], id: string) {
  const it = check(await db.from("content_items").select("id,kind,key,data,version").eq("id", uuid.parse(id)).single());
  return it as { id: string; kind: Kind; key: string | null; data: ItemData; version: number };
}
/** Für die Sammelübersetzung im Dashboard */
export async function readItem(id: string): Promise<Result<{ kind: Kind; key: string | null; data: ItemData; version: number; clean: boolean }>> {
  return run(async () => {
    const { db } = await requireAction("edit"); const it = await loadItem(db, id);
    const p = check(await db.from("content_items").select("published_version").eq("id", id).single());
    return { ok: true, kind: it.kind, key: it.key, data: it.data, version: it.version, clean: p!.published_version === it.version };
  });
}
export async function saveItem(id: string, data: unknown, version: number, autosave: boolean): Promise<Result<{ version: number }>> {
  return run(async () => {
    const { db } = await requireAction("edit");
    const it = await loadItem(db, id);
    const v = check(await db.rpc("save_item", { p_id: id, p_data: cleanData(it.kind, it.key, data), p_version: z.int().parse(version), p_autosave: autosave === true }));
    revalidatePath("/admin", "layout");
    return { ok: true, version: v as number };
  });
}
export async function publishItem(id: string, version: number, publishAt: string | null): Promise<Result> {
  return run(async () => {
    const { db } = await requireAction("edit");
    const it = await loadItem(db, id);
    if (it.version !== version) return fail("eConflict");
    if (isCustom(it.key) && LANGS.some((l) => isReserved(l, String(it.data[l]?.slug ?? "")))) return fail("eSlug");
    const snap = buildSnapshot(it.kind, it.key, it.data);
    if ("error" in snap) return fail(snap.error === "shared" ? "eShared" : "eLangs");
    // Ohne Datum bleibt das bisherige Veröffentlichungsdatum erhalten. Was schon online ist, darf nicht in die Zukunft rutschen.
    const { data: live } = await db.from("content_published").select("publish_at").eq("item_id", id).maybeSingle();
    const before = live ? new Date(live.publish_at as string) : null; const now = new Date();
    let at = publishAt ? new Date(publishAt) : before ?? now;
    if (Number.isNaN(at.getTime())) return fail("eServer");
    if (before && before <= now && at > now) at = before;
    check(await db.rpc("publish_item", { p_id: id, p_version: version, p_snapshot: snap.snapshot, p_publish_at: at.toISOString() }));
    refreshSite();
    return { ok: true };
  });
}
export async function unpublishItem(id: string): Promise<Result> {
  return run(async () => { const { db } = await requireAction("edit"); const it = await loadItem(db, id); if (isFixed(it.kind, it.key) && it.key !== "terms") return fail("eForbidden"); check(await db.rpc("unpublish_item", { p_id: id })); refreshSite(); return { ok: true }; });
}
export async function setVisible(id: string, visible: boolean): Promise<Result> {
  return run(async () => { const { db } = await requireAction("edit"); check(await db.from("content_items").update({ visible: visible === true }).eq("id", uuid.parse(id)).or(NOT_FIXED)); refreshSite(); return { ok: true }; });
}
export async function setTrashed(id: string, trashed: boolean): Promise<Result> {
  return run(async () => {
    const { db } = await requireAction("edit");
    if (trashed) {
      const users = check(await db.from("content_items").select("kind,key,data").is("deleted_at", null).eq("data->shared->>category", uuid.parse(id))) ?? [];
      const { lang } = await ui();
      if (users.length) return fail("catInUse", users.slice(0, 4).map((u) => itemTitle(u.kind as Kind, u.key, u.data as ItemData, lang)).join(", "));
    }
    check(await db.from("content_items").update(trashed ? { deleted_at: new Date().toISOString(), published_version: null, publish_at: null } : { deleted_at: null }).eq("id", uuid.parse(id)).or(NOT_FIXED));
    refreshSite(); return { ok: true };
  });
}
export async function purgeItem(id: string): Promise<Result> {
  return run(async () => {
    const { db } = await requireAction("admin");
    const gone = check(await db.from("content_items").delete().eq("id", uuid.parse(id)).select("kind"));
    if (!gone?.length) return fail("eForbidden");
    await db.rpc("log_own", { p_action: "purge", p_entity: gone[0].kind, p_id: id });
    refreshSite(); return { ok: true };
  });
}
export async function reorder(ids: string[]): Promise<Result> {
  return run(async () => { const { db } = await requireAction("edit"); check(await db.rpc("reorder_items", { p_ids: z.array(uuid).max(500).parse(ids) })); refreshSite(); return { ok: true }; });
}
export async function loadRevision(itemId: string, rev: number): Promise<Result<{ data: ItemData }>> {
  return run(async () => { const { db } = await requireAction("edit"); const r = check(await db.from("content_revisions").select("data").eq("item_id", uuid.parse(itemId)).eq("id", z.int().parse(rev)).single()); return { ok: true, data: r!.data as ItemData }; });
}

// ───────────────────────── Medien ─────────────────────────
const FOLDERS = ["general", "food", "movement", "portrait", "social"];
export async function uploadMedia(form: FormData): Promise<Result<{ id: string }>> {
  return run(async () => {
    const { db, staff } = await requireAction("edit");
    const file = form.get("file"); const replaceId = form.get("replace");
    if (!(file instanceof File) || file.size === 0) return fail("eFormat");
    if (file.size > 4_000_000) return fail("eSize");
    let img; try { img = await processImage(Buffer.from(await file.arrayBuffer())); } catch { return fail("eFormat"); }
    const path = randomUUID(); const bucket = db.storage.from("media");
    const up = await Promise.all(img.files.map((f) => bucket.upload(`${path}/${f.w}.webp`, f.body, { contentType: "image/webp", cacheControl: "31536000" })));
    const bad = up.find((u) => u.error); if (bad?.error) throw bad.error;
    const row = { path, widths: img.widths, width: img.width, height: img.height, bytes: img.bytes, filename: file.name.replace(/[^\p{L}\p{N}._ -]/gu, "").slice(0, 120) || "image" };
    if (replaceId) {
      const id = uuid.parse(replaceId);
      const old = check(await db.from("media").select("path,widths").eq("id", id).single())!;
      check(await db.from("media").update({ ...row, updated_at: new Date().toISOString() }).eq("id", id));
      await bucket.remove((old.widths as number[]).map((w) => `${old.path}/${w}.webp`));
      refreshSite(); return { ok: true, id };
    }
    const folder = String(form.get("folder")); 
    const m = check(await db.from("media").insert({ ...row, folder: FOLDERS.includes(folder) ? folder : "general", created_by: staff.id }).select("id").single())!;
    revalidatePath("/admin", "layout");
    return { ok: true, id: m.id as string };
  });
}
export async function saveMedia(id: string, alt: Record<string, string>, folder: string): Promise<Result> {
  return run(async () => {
    const { db } = await requireAction("edit");
    const clean = Object.fromEntries(LANGS.map((l) => [l, String(alt[l] ?? "").trim().slice(0, 300)]));
    check(await db.from("media").update({ alt: clean, folder: FOLDERS.includes(folder) ? folder : "general", updated_at: new Date().toISOString() }).eq("id", uuid.parse(id)));
    refreshSite(); return { ok: true };
  });
}
export async function deleteMedia(id: string): Promise<Result> {
  return run(async () => {
    const { db } = await requireAction("edit"); uuid.parse(id);
    const [items, pub, set] = await Promise.all([db.from("content_items").select("id,kind,key,data"), db.from("content_published").select("item_id,kind,key,data"), db.from("settings").select("data").eq("key", "public").single()]);
    const { lang } = await ui();
    const used = [...(check(items) ?? []), ...(check(pub) ?? [])].filter((i) => JSON.stringify(i.data).includes(id)).map((i) => itemTitle(i.kind as Kind, i.key, i.data as ItemData, lang));
    if (JSON.stringify(check(set)?.data).includes(id)) used.push("Logo / Favicon");
    if (used.length) return fail("inUse", [...new Set(used)].slice(0, 4).join(", "));
    const m = check(await db.from("media").delete().eq("id", id).select("path,widths").single())!;
    await db.storage.from("media").remove((m.widths as number[]).map((w) => `${m.path}/${w}.webp`));
    revalidatePath("/admin", "layout"); return { ok: true };
  });
}

// ───────────────────────── Anfragen, Einstellungen, Benutzer ─────────────────────────
export async function setRequestStatus(id: string, status: string): Promise<Result> {
  return run(async () => { const { db } = await requireAction("admin"); check(await db.from("contact_requests").update({ status: z.enum(["new", "open", "done", "archived"]).parse(status) }).eq("id", uuid.parse(id))); revalidatePath("/admin", "layout"); return { ok: true }; });
}
export async function deleteRequest(id: string): Promise<Result> {
  return run(async () => { const { db } = await requireAction("admin"); check(await db.from("contact_requests").delete().eq("id", uuid.parse(id))); revalidatePath("/admin", "layout"); return { ok: true }; });
}
export async function saveSettings(input: Record<string, unknown>): Promise<Result> {
  return run(async () => {
    const { db } = await requireAction("configure");
    const { lang } = await ui();
    const out: Record<"public" | "private", Record<string, unknown>> = { public: {}, private: {} };
    for (const f of SETTINGS.flatMap((s) => s.fields)) {
      const raw = input[f.name]; const label = f.label[lang]; let v: unknown;
      if (f.type === "bool") v = raw === true;
      else {
        const s = String(raw ?? "").trim().slice(0, 300);
        if (s && f.type === "url" && !isHttpUrl(s)) return fail("eUrl", label);
        if (s && f.type === "email" && !z.email().safeParse(s).success) return fail("eEmail", label);
        if (s && f.type === "image" && !uuid.safeParse(s).success) return fail("eServer", label);
        if (f.type === "lang") v = isLang(s) ? s : "tr";
        else if (f.type === "number") v = Math.min(36, Math.max(1, Math.round(Number(s)) || 6));
        else v = s;
      }
      out[f.store ?? "public"][f.name] = v;
    }
    for (const key of ["public", "private"] as const) {
      const r = check(await db.from("settings").update({ data: out[key], updated_at: new Date().toISOString() }).eq("key", key).select("key"));
      if (!r?.length) throw new Error("FORBIDDEN");
    }
    refreshSite(); return { ok: true };
  });
}
const setupLink = async (email: string) => {
  const { data, error } = await serviceClient().auth.admin.generateLink({ type: "recovery", email });
  if (error) throw error;
  return `${SITE_URL}/admin/welcome?token=${data.properties.hashed_token}`;
};
export async function addUser(email: string, name: string, role: string): Promise<Result<{ link: string }>> {
  return run(async () => {
    await requireAction("admin");
    const e = z.email().safeParse(email.trim()); if (!e.success) return fail("eEmail");
    const staff_role = z.enum(["admin", "editor", "tech"]).parse(role);
    const { error } = await serviceClient().auth.admin.createUser({ email: e.data, email_confirm: true, user_metadata: { name: name.trim().slice(0, 120) }, app_metadata: { staff_role } });
    if (error) { if (/already/i.test(error.message)) return fail("userExists"); throw error; }
    revalidatePath("/admin/users");
    return { ok: true, link: await setupLink(e.data) };
  });
}
export async function newPasswordLink(id: string): Promise<Result<{ link: string }>> {
  return run(async () => { const { db } = await requireAction("admin"); const p = check(await db.from("profiles").select("email").eq("id", uuid.parse(id)).single())!; return { ok: true, link: await setupLink(p.email as string) }; });
}
export async function updateUser(id: string, patch: { role?: Role; active?: boolean }): Promise<Result> {
  return run(async () => {
    const { db } = await requireAction("admin");
    const p = z.object({ role: z.enum(["admin", "editor", "tech"]).optional(), active: z.boolean().optional() }).parse(patch);
    check(await db.from("profiles").update(p).eq("id", uuid.parse(id)));
    revalidatePath("/admin/users"); return { ok: true };
  });
}
