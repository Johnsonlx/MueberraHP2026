import "@/styles/fonts.css";
import "@/styles/tokens.css";
import "@/styles/site.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Önizleme | Preview | Vorschau", robots: { index: false, follow: false }, icons: { icon: "/brand/icon.svg" } };
export default function L({ children }: { children: React.ReactNode }) { return children; }
