import { PasswordForm } from "@/components/admin/forms";
import { ui } from "@/server/admin-data";
import { requirePage } from "@/server/auth";
export default async function P() { const [{ staff }, { d }] = await Promise.all([requirePage(), ui()]); return <><header className="page-h"><div><h1>{d.account}</h1><p className="muted">{staff.name} {staff.email}, {d[staff.role]}</p></div></header><PasswordForm /></>; }
