"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createItem, purgeItem, reorder, setTrashed } from "@/actions/admin";
import type { LangState } from "@/config/content";
import { LANGS, type Lang } from "@/config/languages";
import { useKit } from "./kit";
export interface Row { id: string; title: string; status: string; statusLabel: string; langs: Record<Lang, LangState>; changed: string; img?: string }
export function CreateButton({ kind, label, primary }: { kind: string; label: string; primary?: boolean }) {
  const { report } = useKit(); const router = useRouter(); const [busy, setBusy] = useState(false);
  return <button type="button" className={primary ? "b primary" : "b"} disabled={busy} onClick={async () => { setBusy(true); const r = await createItem(kind); if (report(r) && r.ok) router.push(`/admin/edit/${r.id}`); else setBusy(false); }}>{label}</button>;
}
export function LangDots({ langs }: { langs: Record<Lang, LangState> }) { const { d } = useKit(); return <span className="dots-l">{LANGS.map((l) => <span key={l} title={d[langs[l] === "empty" ? "emptyLang" : langs[l]]}><i className="ldot" data-s={langs[l]} />{l.toUpperCase()}<span className="vh"> {d[langs[l] === "empty" ? "emptyLang" : langs[l]]}</span></span>)}</span>; }
export function ItemList({ rows, sortable, trash, canEdit, isAdmin }: { rows: Row[]; sortable: boolean; trash: boolean; canEdit: boolean; isAdmin: boolean }) {
  const { d, report, confirm } = useKit(); const router = useRouter(); const [q, setQ] = useState(""); const [local, setLocal] = useState<string[] | null>(null);
  const ordered = local ? local.map((id) => rows.find((r) => r.id === id)!).filter(Boolean) : rows;
  const list = ordered.filter((r) => r.title.toLowerCase().includes(q.toLowerCase()));
  const move = async (i: number, by: number) => { const ids = ordered.map((r) => r.id); const [x] = ids.splice(i, 1); ids.splice(i + by, 0, x); setLocal(ids); if (!report(await reorder(ids))) setLocal(null); else router.refresh(); };
  if (!rows.length) return <p className="panel muted">{trash ? d.emptyTrash : d.empty}</p>;
  return (
    <><input type="search" className="list-q" placeholder={d.search} aria-label={d.search} value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="list">{list.map((r) => { const i = ordered.indexOf(r); return (
        <li key={r.id}>
          {sortable && canEdit && !q && <span className="ord"><button type="button" aria-label={`${d.up}: ${r.title}`} disabled={i === 0} onClick={() => move(i, -1)}>▲</button><button type="button" aria-label={`${d.down}: ${r.title}`} disabled={i === ordered.length - 1} onClick={() => move(i, 1)}>▼</button></span>}
          {trash ? <strong>{r.title || d.untitled}</strong> : <Link href={`/admin/edit/${r.id}`}>{r.title || d.untitled}</Link>}
          <LangDots langs={r.langs} />
          {trash ? <span className="row">{canEdit && <button type="button" className="b" onClick={async () => { if (report(await setTrashed(r.id, false), "saved")) router.refresh(); }}>{d.restore}</button>}{isAdmin && <button type="button" className="b danger-text" onClick={async () => { if (await confirm(d.purgeAsk, d.purge) && report(await purgeItem(r.id))) router.refresh(); }}>{d.purge}</button>}</span> : <span className="tag" data-s={r.status}>{r.statusLabel}</span>}
          <time className="muted">{r.changed}</time>
        </li>); })}</ul>{list.length === 0 && <p className="muted">{d.noMatch}</p>}</>
  );
}
