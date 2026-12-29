import { Sidebar } from "@/components/admin/nav";
import { KIND_NAMES } from "@/i18n/admin";
import { ui } from "@/server/admin-data";
import { may, requirePage } from "@/server/auth";
export default async function L({ children }: { children: React.ReactNode }) {
  const [{ staff, db }, { d, lang }] = await Promise.all([requirePage(), ui()]);
  const n = may(staff, "admin") ? (await db.from("contact_requests").select("id", { count: "exact", head: true }).eq("status", "new")).count ?? 0 : 0;
  const k = (kind: keyof typeof KIND_NAMES) => ({ href: `/admin/content/${kind}`, label: KIND_NAMES[kind][lang] });
  const groups = [
    { title: "Müberra", links: [{ href: "/admin", label: d.dashboard }, ...(may(staff, "admin") ? [{ href: "/admin/requests", label: d.requests, badge: n }] : [])] },
    { title: d.content, links: [{ href: "/admin/pages", label: d.pages }, k("service"), k("article"), k("category"), k("faq"), k("faq_category"), k("tip"), k("social"), k("testimonial"), { href: "/admin/media", label: d.media }] },
    { title: d.manage, links: [...(may(staff, "configure") ? [{ href: "/admin/settings", label: d.settings }] : []), ...(may(staff, "admin") ? [{ href: "/admin/users", label: d.users }] : []), { href: "/admin/activity", label: d.activity }, { href: "/admin/help", label: d.help }] },
  ];
  return <div className="shell"><Sidebar groups={groups} user={staff.name || staff.email} /><main className="work">{children}</main></div>;
}
