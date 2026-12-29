/** Ersatz für next/link, next/navigation, next/headers, next/cache im reinen Browserbetrieb. */
import { useSyncExternalStore, type AnchorHTMLAttributes } from "react";
import { lang, nav } from "../runtime";
export default function Link({ href, onClick, prefetch: _p, ...p }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean }) {
  return <a {...p} href={href} onClick={(e) => { onClick?.(e); if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || p.target === "_blank" || !href.startsWith("/")) return; e.preventDefault(); nav.go(href); }} />;
}
const subs = new Set<() => void>(); export const changed = () => subs.forEach((f) => f());
const router = { push: (u: string) => nav.go(u), replace: (u: string) => nav.go(u), refresh: () => nav.refresh() };
export const useRouter = () => router;
export const usePathname = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => nav.path.split("?")[0]);
export const useParams = () => ({ lang: nav.path.slice(1, 3) });
export class Halt extends Error { constructor(public to?: string) { super("HALT"); } }
export function notFound(): never { throw new Halt(); }
export function redirect(to: string): never { if (nav.rendering) throw new Halt(to); nav.unmount(); nav.go(to); return undefined as never; }
export const revalidatePath = () => {}; export const headers = async () => new Map<string, string>();
export const cookies = async () => ({ get: (k: string) => { const v = k === "mn_admin_lang" ? lang.get() : undefined; return v ? { value: v } : undefined; }, set: (_: string, v: string) => lang.set(v) });
