import "@/styles/fonts.css";
import "@/styles/tokens.css";
import "@/styles/admin.css";
import type { Metadata } from "next";
import { KitProvider } from "@/components/admin/kit";
import { ui } from "@/server/admin-data";
export const metadata: Metadata = { title: "Müberra Nutrition: Panel", robots: { index: false, follow: false }, icons: { icon: "/brand/icon.svg" } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { lang, d } = await ui();
  return <html lang={lang}><body><KitProvider d={d} lang={lang}>{children}</KitProvider></body></html>;
}
