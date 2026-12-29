import { isLang } from "@/config/languages";
type K = "errName" | "errEmail" | "errPhone" | "errMessage" | "errConsent" | "errLimit" | "errServer" | "errCheck";
export type ContactState = { status: "idle" } | { status: "ok" } | { status: "error"; message: K; errors?: Record<string, K>; values?: Record<string, string> };
/** Hinweise für die Person am Bildschirm. Verbindlich prüft die Datenbankfunktion submit_contact. */
export async function sendContact(_: ContactState, f: FormData): Promise<ContactState> {
  const g = (k: string) => String(f.get(k) ?? "").trim(); const values = { name: g("name"), email: g("email"), phone: g("phone"), message: g("message") };
  if (g("website") || Number(f.get("elapsed") || NaN) < 2000) return { status: "ok" };
  const errors: Record<string, K> = {};
  if (values.name.length < 2) errors.name = "errName"; if (!/^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(values.email)) errors.email = "errEmail";
  if (!/^$|^[+()\d /.-]{6,40}$/.test(values.phone)) errors.phone = "errPhone"; if (values.message.length < 10) errors.message = "errMessage"; if (g("consent") !== "on") errors.consent = "errConsent";
  if (Object.keys(errors).length) return { status: "error", message: "errCheck", errors, values };
  try {
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!; const l = g("uiLang");
    const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/submit_contact`, { method: "POST", headers: { apikey: key, "content-type": "application/json" }, body: JSON.stringify({ p_name: values.name, p_email: values.email, p_phone: values.phone, p_message: values.message, p_lang: isLang(l) ? l : "tr", p_service: g("service") || null, p_consent: true }) });
    const a = r.ok ? await r.json() : null;
    if (a === "ok") return { status: "ok" };
    return { status: "error", message: a === "limit" ? "errLimit" : a === "invalid" ? "errCheck" : "errServer", values };
  } catch { return { status: "error", message: "errServer", values }; }
}
