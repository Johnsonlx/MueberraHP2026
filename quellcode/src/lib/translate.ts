/** Übersetzt Einträge in die übrigen Sprachen. Den Dienst selbst stellt statisch/worker/index.js bereit. */
import { fieldsFor, isEmpty, slugify, type Doc, type ItemData, type Kind, type Values } from "@/config/content";
import { LANGS, type Lang } from "@/config/languages";

export interface Piece { text: string; max?: number }
/** Wird von der Browserfassung gesetzt. Ohne Dienst bleibt die Übersetzung im Dashboard ausgeblendet. */
export const translator: { run?: (from: Lang, to: Lang, items: Piece[]) => Promise<string[]> } = {};
export class TranslateError extends Error {}

type Marks = NonNullable<Doc["marks"]>;
/** Formatierungen werden als <g1>…</g1> mitgeschickt und danach wiederhergestellt. */
export function encode(nodes: Doc[]): { text: string; marks: Marks[] } {
  const marks: Marks[] = [];
  const text = nodes.map((n) => n.type === "hardBreak" ? "<br>" : n.marks?.length ? `<g${marks.push(n.marks)}>${n.text ?? ""}</g${marks.length}>` : n.text ?? "").join("");
  return { text, marks };
}
export function decode(s: string, marks: Marks[]): Doc[] {
  const out: Doc[] = []; let cur = 0;
  for (const p of s.split(/(<\/?g\d+>|<br\s*\/?>)/)) {
    if (!p) continue; const m = p.match(/^<(\/?)g(\d+)>$/);
    if (m) cur = m[1] ? 0 : Number(m[2]);
    else if (/^<br/.test(p)) out.push({ type: "hardBreak" });
    else out.push({ type: "text", text: p, ...(marks[cur - 1] ? { marks: marks[cur - 1] } : {}) });
  }
  return out;
}
const isText = (n: Doc) => !!n.content?.some((c) => c.type === "text");

export async function translateItem(kind: Kind, key: string | null, data: ItemData, from: Lang, targets: Lang[], only?: Set<string>): Promise<ItemData> {
  const run = translator.run; if (!run) throw new TranslateError("eTranslate");
  const src = data[from] ?? {}; const fields = fieldsFor(kind, key).filter((f) => f.scope === "lang");
  const done = await Promise.all(targets.filter((l) => l !== from).map(async (to): Promise<[Lang, Values]> => {
    const dst: Values = { ...(data[to] ?? {}) }; const pieces: Piece[] = []; const finish: ((r: string[]) => void)[] = [];
    const ask = (text: string, max: number | undefined, put: (t: string) => void) => { const lead = text.match(/^\s*/)![0], tail = text.trim() ? text.match(/\s*$/)![0] : ""; if (!text.trim()) return put(text); const n = pieces.push({ text: text.trim(), max }) - 1; finish.push((r) => put(lead + r[n] + tail)); };
    for (const f of fields) {
      const v = src[f.name];
      if (f.type === "slug" || isEmpty(f.type, v)) continue;
      if (only ? !only.has(f.name) : !isEmpty(f.type, dst[f.name])) continue;
      if (f.name === "sources") { dst[f.name] = v; continue; } // Quellenangaben bleiben im Original
      if (f.type === "rich") {
        const doc = JSON.parse(JSON.stringify(v)) as Doc; dst[f.name] = doc;
        const walk = (n: Doc) => { if (isText(n)) { const e = encode(n.content!); ask(e.text, undefined, (t) => { n.content = decode(t, e.marks); }); } else n.content?.forEach(walk); };
        walk(doc);
      } else if (f.type === "lines") {
        const rows = String(v).split("\n").map((r) => r.split("|")); rows.forEach((r) => r.forEach((c, i) => ask(c, undefined, (t) => { r[i] = t; })));
        finish.push(() => { dst[f.name] = rows.map((r) => r.join("|")).join("\n"); });
      } else ask(String(v), f.max, (t) => { dst[f.name] = f.max && t.length > f.max ? t.slice(0, t.lastIndexOf(" ", f.max)) : t; });
    }
    const res: string[] = [];
    for (let i = 0; i < pieces.length;) { let n = 0, k = i; while (k < pieces.length && k - i < 30 && (k === i || n + pieces[k].text.length < 2600)) n += pieces[k++].text.length; res.push(...(await run(from, to, pieces.slice(i, k)))); i = k; }
    finish.forEach((x) => x(res));
    if (fields.some((f) => f.name === "slug") && !dst.slug && typeof dst.title === "string") dst.slug = slugify(dst.title, to);
    return [to, dst];
  }));
  return { ...data, ...Object.fromEntries(done) };
}
export const others = (from: Lang) => LANGS.filter((l) => l !== from);
