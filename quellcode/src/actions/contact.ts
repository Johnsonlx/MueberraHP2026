"use server";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { z } from "zod";
import { LANGS } from "@/config/languages";
import { requireSecret } from "@/server/env";
import { notifyNewRequest } from "@/server/mail";
import { serviceClient } from "@/server/supabase";

type ErrKey = "errName" | "errEmail" | "errPhone" | "errMessage" | "errConsent" | "errLimit" | "errServer" | "errCheck";
export type ContactState = { status: "idle" } | { status: "ok" } | { status: "error"; message: ErrKey; errors?: Record<string, ErrKey>; values?: Record<string, string> };

const noControl = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
const schema = z.object({
  name: z.string().transform((s) => noControl(s).replace(/\s+/g, " ").trim()).pipe(z.string().min(2).max(120)),
  email: z.string().trim().max(200).pipe(z.email()),
  phone: z.string().trim().max(40).regex(/^$|^[+()\d\s/.-]{6,40}$/),
  message: z.string().transform((s) => noControl(s).trim()).pipe(z.string().min(10).max(4000)),
  uiLang: z.enum(LANGS).catch("tr"),
  service: z.union([z.literal(""), z.uuid()]).catch(""),
  consent: z.literal("on"),
});
const ERR: Record<string, ErrKey> = { name: "errName", email: "errEmail", phone: "errPhone", message: "errMessage", consent: "errConsent" };

export async function sendContact(_: ContactState, form: FormData): Promise<ContactState> {
  const raw = Object.fromEntries(["name", "email", "phone", "message", "uiLang", "service", "consent"].map((k) => [k, String(form.get(k) ?? "")]));
  const values = { name: raw.name, email: raw.email, phone: raw.phone, message: raw.message };
  // Unsichtbares Feld ausgefüllt oder in unter zwei Sekunden abgeschickt: Bot. Keine Rückmeldung darüber geben.
  const elapsed = Number(form.get("elapsed") || NaN);
  if (form.get("website") || elapsed < 2000) return { status: "ok" };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, ErrKey> = {};
    for (const i of parsed.error.issues) { const k = String(i.path[0]); if (ERR[k]) errors[k] = ERR[k]; }
    return { status: "error", message: "errCheck", errors, values };
  }
  try {
    const db = serviceClient();
    const h = await headers();
    const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    const key = "contact:" + createHmac("sha256", requireSecret("RATE_LIMIT_SECRET")).update(ip).digest("hex");
    const limit = await db.rpc("hit_rate_limit", { p_key: key, p_max: 5, p_seconds: 3600 });
    if (limit.error) throw limit.error;
    if (!limit.data) return { status: "error", message: "errLimit", values };

    const v = parsed.data;
    let service = "";
    if (v.service) {
      const { data } = await db.from("content_published").select("data").eq("item_id", v.service).eq("kind", "service").maybeSingle();
      service = String(data?.data?.tr?.title ?? "").slice(0, 200);
    }
    const { error } = await db.from("contact_requests").insert({ name: v.name, email: v.email, phone: v.phone, message: v.message, lang: v.uiLang, service });
    if (error) throw error;
    after(() => notifyNewRequest(db)); // blockiert die Antwort nicht
    return { status: "ok" };
  } catch (e) {
    console.error("Kontaktformular:", e instanceof Error ? e.message : JSON.stringify(e));
    return { status: "error", message: "errServer", values };
  }
}
