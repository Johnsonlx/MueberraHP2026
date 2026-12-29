/** Erstes Administratorkonto: npm run create-admin -- name@beispiel.de "Vorname Nachname" → gibt einen einmaligen Einrichtungslink aus. */
import { createClient } from "@supabase/supabase-js";
async function main() {
  const [email, name = ""] = process.argv.slice(2);
  if (!email?.includes("@")) throw new Error('Aufruf: npm run create-admin -- name@beispiel.de "Vorname Nachname"');
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
  const { error } = await db.auth.admin.createUser({ email, email_confirm: true, user_metadata: { name }, app_metadata: { staff_role: "admin" } });
  if (error && !/already/i.test(error.message)) throw error;
  const { data, error: e2 } = await db.auth.admin.generateLink({ type: "recovery", email });
  if (e2) throw e2;
  console.log(`\nEinmaliger Link zum Festlegen des Passworts (1 Stunde gültig):\n${process.env.NEXT_PUBLIC_SITE_URL}/admin/welcome?token=${data.properties.hashed_token}&type=recovery\n`);
}
main().catch((e) => { console.error(e.message ?? e); process.exit(1); });
