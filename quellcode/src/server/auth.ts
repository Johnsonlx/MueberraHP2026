import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { userClient } from "./supabase";

export type Role = "admin" | "editor" | "tech";
export interface Staff { id: string; email: string; name: string; role: Role }
export type Right = "edit" | "configure" | "admin";
const RIGHTS: Record<Right, Role[]> = { edit: ["admin", "editor"], configure: ["admin", "tech"], admin: ["admin"] };
export const may = (s: { role: Role }, r: Right) => RIGHTS[r].includes(s.role);

/** Prüft die Sitzung beim Auth-Server (nicht nur das Cookie) und lädt das aktive Profil. */
export const currentStaff = cache(async (): Promise<{ staff: Staff; db: SupabaseClient } | null> => {
  const db = await userClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return null;
  const { data } = await db.from("profiles").select("id,email,name,role,active").eq("id", user.id).maybeSingle();
  return data?.active ? { staff: data as Staff, db } : null;
});
/** Für Seiten: leitet um. */
export async function requirePage(right?: Right) {
  const s = await currentStaff();
  if (!s) redirect("/admin/login?reason=inactive");
  if (right && !may(s.staff, right)) redirect("/admin");
  return s;
}
/** Für Aktionen: wirft. Zusätzlich greift in der Datenbank Row Level Security. */
export async function requireAction(right?: Right) {
  const s = await currentStaff();
  if (!s || (right && !may(s.staff, right))) throw new Error("FORBIDDEN");
  return s;
}
