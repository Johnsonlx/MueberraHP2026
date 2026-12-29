import type { L10n } from "@/config/languages";
export interface MediaRow { id: string; path: string; widths: number[]; width: number; height: number; alt: Partial<L10n> }
export interface Media { id: string; src: string; srcSet: string; width: number; height: number; alt: Partial<L10n> }
export const VARIANTS = [480, 960, 1600, 2400];
export function toMedia(m: MediaRow): Media {
  const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${m.path}`;
  const ws = [...m.widths].sort((a, b) => a - b);
  return {
    id: m.id, width: m.width, height: m.height, alt: m.alt ?? {},
    src: `${base}/${ws.find((w) => w >= 960) ?? ws[ws.length - 1]}.webp`,
    srcSet: ws.map((w) => `${base}/${w}.webp ${w}w`).join(", "),
  };
}
