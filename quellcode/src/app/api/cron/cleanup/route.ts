import { timingSafeEqual } from "node:crypto";
import { requireSecret } from "@/server/env";
import { serviceClient } from "@/server/supabase";
export const dynamic = "force-dynamic";
/** Täglich aufrufen (siehe vercel.json): löscht Kontaktanfragen nach Ablauf der eingestellten Frist. */
export async function GET(req: Request) {
  const got = Buffer.from(req.headers.get("authorization") ?? ""); const want = Buffer.from(`Bearer ${requireSecret("CRON_SECRET")}`);
  if (got.length !== want.length || !timingSafeEqual(got, want)) return new Response("Unauthorized", { status: 401 });
  const { data, error } = await serviceClient().rpc("cleanup_personal_data");
  if (error) { console.error("Aufräumdienst:", error.message); return new Response("Error", { status: 500 }); }
  return Response.json({ deleted: data });
}
