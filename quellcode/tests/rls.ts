/** Rechteprüfung direkt gegen die Supabase-API, ohne Umweg über die Website. NUR gegen eine Entwicklungsumgebung ausführen. */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
if (!/127\.0\.0\.1|localhost/.test(url) && process.env.ALLOW_REMOTE_TESTS !== "yes") { console.error("Abbruch: Diese Tests legen Benutzer an und gehören in eine Entwicklungsumgebung."); process.exit(1); }
const opt = { auth: { persistSession: false } };
const anon = createClient(url, key, opt), root = createClient(url, process.env.SUPABASE_SECRET_KEY!, opt);
let bad = 0; const ok = (n: string, v: boolean) => { console.log(`${v ? "✓" : "✗"} ${n}`); if (!v) bad++; };
const run = Date.now().toString(36);
async function user(role: string | null, active = true): Promise<[SupabaseClient, string]> {
  const email = `${role ?? "none"}-${active}-${run}@test.local`, password = "ein langes Testpasswort";
  const { data, error } = await root.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: role ? { staff_role: role } : {}, user_metadata: { staff_role: "admin", name: "T" } });
  if (error) throw error; if (!active) await root.from("profiles").update({ active: false }).eq("id", data.user.id);
  const c = createClient(url, key, opt); const r = await c.auth.signInWithPassword({ email, password }); if (r.error) throw r.error; return [c, data.user.id];
}
const n = async (q: PromiseLike<{ data: unknown }>) => { const { data } = await q; return Array.isArray(data) ? data.length : data ? 1 : 0; };
async function main() {
  const { data: req } = await root.from("contact_requests").insert({ name: "Geheim", email: "a@b.de", lang: "de", message: "vertraulich 123" }).select("id").single();
  const [ed, edId] = await user("editor"), [tech] = await user("tech"), [adm] = await user("admin"), [off] = await user("editor", false), [none, noneId] = await user(null);
  const { data: draft, error: de } = await ed.from("content_items").insert({ kind: "tip", data: { tr: { title: "Entwurf" } } }).select("id,version").single(); if (de) throw new Error(de.message); const id = draft!.id;

  for (const t of ["content_items", "content_revisions", "contact_requests", "profiles", "activity_log", "rate_limits"]) ok(`Besucher: kein Zugriff auf ${t}`, (await n(anon.from(t).select("*"))) === 0);
  ok("Besucher: liest Veröffentlichtes", (await n(anon.from("content_published").select("item_id"))) > 20);
  ok("Besucher: sieht nur öffentliche Einstellungen", (await n(anon.from("settings").select("key"))) === 1);
  ok("Besucher: kann nichts veröffentlichen", !!(await anon.from("content_published").insert({ item_id: id, kind: "tip", data: {} })).error);
  ok("Besucher: kann keine Anfrage an der Prüfung vorbei schreiben", !!(await anon.from("contact_requests").insert({ name: "x", email: "x", lang: "tr", message: "x" })).error);
  for (const f of ["hit_rate_limit", "cleanup_personal_data", "log_activity", "save_item", "publish_item"]) ok(`Besucher: Funktion ${f} gesperrt`, !!(await anon.rpc(f, f === "hit_rate_limit" ? { p_key: "x", p_max: 1, p_seconds: 1 } : f === "log_activity" ? { p_action: "a", p_entity: "b", p_id: "c" } : f === "save_item" ? { p_id: id, p_data: {}, p_version: 1 } : f === "publish_item" ? { p_id: id, p_version: 1, p_snapshot: {} } : {})).error);
  const hour = new Date(Date.now() + 3600e3).toISOString();
  ok("Redaktion: kann planen", !(await ed.rpc("publish_item", { p_id: id, p_version: 1, p_snapshot: { tr: { title: "Geplant" } }, p_publish_at: hour })).error);
  ok("Besucher: sieht geplante Inhalte nicht", (await n(anon.from("content_published").select("item_id").eq("item_id", id))) === 0);
  await ed.rpc("publish_item", { p_id: id, p_version: 1, p_snapshot: { tr: { title: "Jetzt" } } });
  ok("Besucher: sieht Inhalt nach Veröffentlichung", (await n(anon.from("content_published").select("item_id").eq("item_id", id))) === 1);
  ok("Veralteter Stand wird abgelehnt", /VERSION_CONFLICT/.test((await ed.rpc("save_item", { p_id: id, p_data: { tr: {} }, p_version: 99 })).error?.message ?? ""));
  await ed.from("content_items").update({ visible: false }).eq("id", id);
  ok("Besucher: sieht ausgeblendete Inhalte nicht", (await n(anon.from("content_published").select("item_id").eq("item_id", id))) === 0);
  ok("Redaktion: kann nicht endgültig löschen", (await n(ed.from("content_items").delete().eq("id", id).select())) === 0);
  ok("Redaktion: sieht keine Kontaktanfragen", (await n(ed.from("contact_requests").select("*"))) === 0);
  await ed.from("profiles").update({ role: "admin" }).eq("id", edId);
  ok("Redaktion: kann sich nicht selbst befördern", (await root.from("profiles").select("role").eq("id", edId).single()).data!.role === "editor");
  await ed.from("settings").update({ data: { hacked: true } }).eq("key", "public");
  ok("Redaktion: kann Einstellungen nicht ändern", !(await root.from("settings").select("data").eq("key", "public").single()).data!.data.hacked);
  ok("Redaktion: kein Bildupload in fremden Formaten", !!(await ed.storage.from("media").upload(`x/${run}.svg`, "<svg/>", { contentType: "image/svg+xml" })).error);
  ok("Technik: sieht keine Kontaktanfragen", (await n(tech.from("contact_requests").select("*"))) === 0);
  ok("Technik: kann keine Inhalte ändern", (await n(tech.from("content_items").update({ sort: 9 }).eq("id", id).select())) === 0);
  ok("Technik: liest interne Einstellungen", (await n(tech.from("settings").select("key"))) === 2);
  for (const [c, name] of [[off, "Gesperrtes Konto"], [none, "Selbst registriertes Konto"]] as const) { ok(`${name}: sieht keine Entwürfe`, (await n(c.from("content_items").select("id"))) === 0); ok(`${name}: kann nichts anlegen`, !!(await c.from("content_items").insert({ kind: "tip" })).error); ok(`${name}: kein Upload`, !!(await c.storage.from("media").upload(`x/${name.length}${run}.webp`, "x", { contentType: "image/webp" })).error); }
  ok("user_metadata verleiht keine Rechte", (await root.from("profiles").select("active").eq("id", noneId).single()).data!.active === false);
  ok("Administration: liest Kontaktanfragen", (await n(adm.from("contact_requests").select("id").eq("id", req!.id))) === 1);
  ok("Administration: kann den Text einer Anfrage nicht verändern", !!(await adm.from("contact_requests").update({ message: "x" }).eq("id", req!.id)).error);
  await root.from("contact_requests").update({ created_at: "2020-01-01" }).eq("id", req!.id); await root.rpc("cleanup_personal_data");
  ok("Löschfrist: alte Anfrage wird entfernt", (await n(root.from("contact_requests").select("id").eq("id", req!.id))) === 0);
  await root.from("content_items").delete().eq("id", id);
  for (const u of (await root.from("profiles").select("id,email").like("email", `%${run}@test.local`)).data ?? []) await root.auth.admin.deleteUser(u.id);
  console.log(bad ? `\n${bad} Test(s) nicht bestanden` : "\nAlle Tests bestanden"); process.exit(bad ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
