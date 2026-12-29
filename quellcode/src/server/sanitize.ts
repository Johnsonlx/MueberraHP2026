import { fieldsFor, slugify, type Doc, type Field, type ItemData, type Kind, type Values } from "@/config/content";
import { LANGS, type Lang } from "@/config/languages";
const NODES = new Set(["doc", "paragraph", "heading", "bulletList", "orderedList", "listItem", "blockquote", "horizontalRule", "hardBreak", "image", "text"]);
const MARKS = new Set(["bold", "italic", "underline", "link"]);
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isHttpUrl = (s: string) => { try { return ["http:", "https:"].includes(new URL(s).protocol); } catch { return false; } };
const okLink = (s: unknown): s is string => typeof s === "string" && s.length < 2000 && (isHttpUrl(s) || /^(mailto:|tel:|\/(?!\/)|#)/i.test(s));

export function cleanDoc(n: unknown, depth = 0): Doc | null {
  if (!n || typeof n !== "object" || depth > 12) return null;
  const d = n as Doc;
  if (!NODES.has(d.type)) return null;
  if (d.type === "text") {
    if (typeof d.text !== "string" || !d.text) return null;
    const marks = (Array.isArray(d.marks) ? d.marks : []).filter((m) => MARKS.has(m?.type) && (m.type !== "link" || okLink(m.attrs?.href))).map((m) => (m.type === "link" ? { type: "link", attrs: { href: m.attrs!.href } } : { type: m.type }));
    return { type: "text", text: d.text.slice(0, 20000), ...(marks.length ? { marks } : {}) };
  }
  if (d.type === "image") return UUID.test(String(d.attrs?.mediaId)) ? { type: "image", attrs: { mediaId: d.attrs!.mediaId } } : null;
  const out: Doc = { type: d.type };
  if (d.type === "heading") out.attrs = { level: d.attrs?.level === 3 ? 3 : 2 };
  if (Array.isArray(d.content)) out.content = d.content.slice(0, 800).map((c) => cleanDoc(c, depth + 1)).filter((c): c is Doc => !!c);
  return out;
}
function cleanValue(f: Field, v: unknown, lang: Lang): unknown {
  if (f.type === "rich") return cleanDoc(v) ?? undefined;
  if (f.type === "bool") return v === true;
  if (typeof v !== "string") return undefined;
  const s = v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").slice(0, f.max ?? 6000);
  switch (f.type) {
    case "slug": return slugify(s, lang);
    case "url": return s.trim() === "" || isHttpUrl(s.trim()) ? s.trim() : undefined;
    case "image": case "ref": return UUID.test(s) ? s : undefined;
    case "select": return f.options?.some((o) => o.value === s) ? s : undefined;
    case "text": return s.replace(/\s*\n\s*/g, " ");
    default: return s;
  }
}
/** Übernimmt nur Felder, die das Inhaltsmodell kennt. */
export function cleanData(kind: Kind, key: string | null, input: unknown): ItemData {
  const src = (input && typeof input === "object" ? input : {}) as ItemData;
  const fields = fieldsFor(kind, key);
  const part = (scope: Field["scope"], v: Values | undefined, lang: Lang) => Object.fromEntries(fields.filter((f) => f.scope === scope).map((f) => [f.name, cleanValue(f, v?.[f.name], lang)]).filter(([, x]) => x !== undefined));
  return { shared: part("shared", src.shared, "tr"), ...Object.fromEntries(LANGS.map((l) => [l, part("lang", src[l], l)])) };
}
