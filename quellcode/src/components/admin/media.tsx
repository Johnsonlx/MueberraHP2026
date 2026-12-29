"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deleteMedia, saveMedia, uploadMedia } from "@/actions/admin";
import { LANGS, LANG_NAMES } from "@/config/languages";
import { FOLDERS, shrink, useKit, type AdminMedia } from "./kit";

export function Uploader({ folder = "general", replace, onDone, label, multiple }: { folder?: string; replace?: string; onDone: (id: string) => void; label: string; multiple?: boolean }) {
  const { d, report } = useKit(); const [busy, setBusy] = useState(false); const router = useRouter(); const input = useRef<HTMLInputElement>(null);
  async function go(files: FileList | null) {
    if (!files?.length) return; setBusy(true);
    let last = "";
    for (const f of Array.from(files).slice(0, multiple ? 20 : 1)) {
      const fd = new FormData(); fd.set("file", await shrink(f)); fd.set("folder", folder); if (replace) fd.set("replace", replace);
      try { const r = await uploadMedia(fd); if (report(r, "uploadOk") && r.ok) last = r.id; } catch { report({ ok: false, error: "eSize" }); }
    }
    setBusy(false); if (input.current) input.current.value = ""; router.refresh(); if (last) onDone(last);
  }
  return <label className="b" data-busy={busy}>{busy ? d.uploading : label}<input ref={input} type="file" className="vh" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} disabled={busy} onChange={(e) => go(e.target.files)} /></label>;
}
export function FolderTabs({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { d } = useKit();
  return <div className="tabs" role="group" aria-label={d.folder}>{[["", "all"] as const, ...FOLDERS].map(([v, k]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{d[k]}</button>)}</div>;
}
export function MediaPicker({ media, onPick, onClose }: { media: AdminMedia[]; onPick: (id: string) => void; onClose: () => void }) {
  const { d, lang } = useKit(); const [folder, setFolder] = useState("");
  const list = media.filter((m) => !folder || m.folder === folder);
  return (
    <dialog className="dlg wide" ref={(el) => { if (el && !el.open) el.showModal(); }} onClose={onClose} aria-label={d.chooseImage}>
      <div className="row between"><h2>{d.chooseImage}</h2><button type="button" className="b ghost" onClick={onClose}>{d.cancel}</button></div>
      <div className="row between"><FolderTabs value={folder} onChange={setFolder} /><Uploader folder={folder || "general"} label={d.upload} onDone={onPick} /></div>
      <div className="mgrid">{list.map((m) => <button key={m.id} type="button" onClick={() => onPick(m.id)}><img src={m.src} srcSet={m.srcSet} sizes="180px" alt={m.alt[lang] || m.filename} loading="lazy" /></button>)}</div>
      {list.length === 0 && <p className="muted">{d.noImages}</p>}
    </dialog>
  );
}
export function MediaLibrary({ media, canEdit }: { media: AdminMedia[]; canEdit: boolean }) {
  const { d, lang } = useKit(); const [folder, setFolder] = useState(""); const [open, setOpen] = useState(""); const [q, setQ] = useState("");
  const list = media.filter((m) => (!folder || m.folder === folder) && (!q || `${m.filename} ${Object.values(m.alt).join(" ")}`.toLowerCase().includes(q.toLowerCase())));
  const cur = media.find((m) => m.id === open);
  return (
    <>
      <div className="row between"><FolderTabs value={folder} onChange={setFolder} /><div className="row"><input type="search" placeholder={d.search} aria-label={d.search} value={q} onChange={(e) => setQ(e.target.value)} />{canEdit && <Uploader multiple folder={folder || "general"} label={d.upload} onDone={setOpen} />}</div></div>
      <p className="muted">{d.uploadHelp}</p>
      <div className="mgrid">{list.map((m) => { const miss = LANGS.filter((l) => !m.alt[l]?.trim()); return <button key={m.id} type="button" onClick={() => setOpen(m.id)}><img src={m.src} srcSet={m.srcSet} sizes="220px" alt={m.alt[lang] || m.filename} loading="lazy" />{miss.length > 0 && <span className="tag warn">{d.altMissing}: {miss.join(", ").toUpperCase()}</span>}</button>; })}</div>
      {list.length === 0 && <p className="muted">{d.noImages}</p>}
      {cur && <MediaDetail key={cur.id + cur.src} m={cur} canEdit={canEdit} onClose={() => setOpen("")} />}
    </>
  );
}
function MediaDetail({ m, canEdit, onClose }: { m: AdminMedia; canEdit: boolean; onClose: () => void }) {
  const { d, confirm, report } = useKit(); const router = useRouter(); const [alt, setAlt] = useState<Record<string, string>>(m.alt as Record<string, string>); const [folder, setFolder] = useState(m.folder);
  return (
    <dialog className="dlg wide" ref={(el) => { if (el && !el.open) el.showModal(); }} onClose={onClose} aria-label={m.filename}>
      <div className="mdetail">
        <div><img src={m.src} alt="" /><p className="muted">{m.filename}<br />{m.width} × {m.height} px, {Math.round(m.bytes / 1024)} KB</p></div>
        <form onSubmit={async (e) => { e.preventDefault(); if (report(await saveMedia(m.id, alt, folder), "saved")) { router.refresh(); onClose(); } }}>
          <h2>{d.alt}</h2><p className="muted">{d.altHelp}</p>
          {LANGS.map((l) => <label key={l} className="field"><span>{LANG_NAMES[l]}</span><textarea lang={l} rows={2} maxLength={300} value={alt[l] ?? ""} disabled={!canEdit} onChange={(e) => setAlt({ ...alt, [l]: e.target.value })} /></label>)}
          <label className="field"><span>{d.folder}</span><select value={folder} disabled={!canEdit} onChange={(e) => setFolder(e.target.value)}>{FOLDERS.map(([v, k]) => <option key={v} value={v}>{d[k]}</option>)}</select></label>
          {canEdit && <><div className="row"><button className="b primary">{d.save}</button><button type="button" className="b ghost" onClick={onClose}>{d.cancel}</button></div>
            <hr /><p className="muted">{d.replaceHelp}</p><div className="row between"><Uploader replace={m.id} label={d.replace} onDone={() => {}} /><button type="button" className="b danger-text" onClick={async () => { if (await confirm(d.removeAsk, d.remove) && report(await deleteMedia(m.id))) { onClose(); router.refresh(); } }}>{d.remove}</button></div></>}
        </form>
      </div>
    </dialog>
  );
}
