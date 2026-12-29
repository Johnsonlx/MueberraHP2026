import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { SITE_URL } from "./env";
/** Kurzer Hinweis ohne personenbezogene Daten; Details stehen geschützt im Dashboard. Fehler verhindern nie das Speichern der Anfrage. */
export async function notifyNewRequest(db: SupabaseClient) {
  const { SMTP_URL, SMTP_FROM } = process.env;
  if (!SMTP_URL || !SMTP_FROM) return;
  try {
    const { data } = await db.from("settings").select("data").eq("key", "private").maybeSingle();
    const to = data?.data?.notifyEmail;
    if (!to) return;
    await nodemailer.createTransport(SMTP_URL, { connectionTimeout: 5000, socketTimeout: 5000 } as never).sendMail({
      from: SMTP_FROM, to, subject: "Yeni talep / Neue Anfrage: Müberra Nutrition",
      text: `Web sitenizde yeni bir talep var.\nAuf Ihrer Website ist eine neue Anfrage eingegangen.\nThere is a new request on your website.\n\n${SITE_URL}/admin/requests\n`,
    });
  } catch (e) { console.error("Benachrichtigung:", e instanceof Error ? e.message : e); }
}
