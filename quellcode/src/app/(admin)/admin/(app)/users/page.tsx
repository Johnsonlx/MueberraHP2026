import { Users, type UserRow } from "@/components/admin/forms";
import { ui } from "@/server/admin-data";
import { requirePage } from "@/server/auth";
export default async function P() { const [{ staff, db }, { d }] = await Promise.all([requirePage("admin"), ui()]); const { data } = await db.from("profiles").select("id,email,name,role,active").order("created_at"); return <><header className="page-h"><h1>{d.users}</h1></header><Users users={(data ?? []) as UserRow[]} me={staff.id} /></>; }
