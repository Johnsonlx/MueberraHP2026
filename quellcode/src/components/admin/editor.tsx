"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadRevision, publishItem, saveItem, setTrashed, setVisible, unpublishItem } from "@/actions/admin";
import { buildSnapshot, docText, fieldsFor, isEmpty, isFixed, itemTitle, langState, slugify, type Field, type ItemData, type Kind } from "@/config/content";
import { LANGS, LANG_NAMES, LOCALES, type Lang } from "@/config/languages";
import { others, translateItem, TranslateError, translator } from "@/lib/translate";
import type { AdminKey } from "@/i18n/admin";
import { useKit, type AdminMedia } from "./kit";
import { MediaPicker } from "./media";
import { RichEditor } from "./rich-editor";

export interface EditorItem { id: string; kind: Kind; key: string | null; data: ItemData; version: number; published_version: number | null; publish_at: string | null; visible: boolean }
export interface Revision { id: number; action: string; at: string; by: string }
type Save = "saved" | "dirty" | "saving" | "error";
const localInput = (iso: string | null) => { if (!iso) return ""; const t = new Date(iso); return new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };

export function Editor({ item, media, refs, revisions, startLang }: { item: EditorItem; media: AdminMedia[]; refs: Record<string, { id: string; label: string }[]>; revisions: Revision[]; startLang: Lang }) {
  const kit = useKit(); const { d } = kit; const router = useRouter();
  const [data, setData] = useState<ItemData>(item.data); const [lang, setLang] = useState<Lang>(startLang); const [cmp, setCmp] = useState<Lang | "">("");
  const [state, setState] = useState<Save>("saved"); const [epoch, setEpoch] = useState(0); const [at, setAt] = useState(""); const [busy, setBusy] = useState(false);
  const ref = useRef({ data: item.data, version: item.version, saving: null as Promise<boolean> | null, stale: false, blocked: false });
  const fields = useMemo(() => fieldsFor(item.kind, item.key), [item.kind, item.key]);
  const [published, setPublished] = useState(item.published_version); const [version, setVersion] = useState(item.version); const [pubAt, setPubAt] = useState(item.publish_at);
  useEffect(() => { setAt(localInput(pubAt)); }, [pubAt]);

  const fixed = isFixed(item.kind, item.key); const canTr = !!translator.run; const [auto, setAuto] = useState(true); const [trBusy, setTrBusy] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<Lang, string[]>>>({}); // geänderte Felder je Sprache seit dem Öffnen

  const save = useCallback(async (auto: boolean): Promise<boolean> => {
    const r = ref.current;
    if (r.saving) await r.saving;
    if (!r.stale) return true;
    if (r.blocked && auto) return false;
    const job = (async () => {
      setState("saving"); r.stale = false;
      try {
        const res = await saveItem(item.id, r.data, r.version, auto);
        if (res.ok) { r.version = res.version; setVersion(res.version); r.blocked = false; setState(r.stale ? "dirty" : "saved"); return true; }
        r.stale = true; r.blocked = res.error === "eConflict"; setState("error"); kit.report(res); return false;
      } catch { r.stale = true; setState("error"); if (!auto) kit.toast(d.eServer, true); return false; }
    })();
    r.saving = job; const ok = await job; r.saving = null; return ok;
  }, [item.id, kit, d]);

  const change = (next: ItemData) => { setData(next); ref.current.data = next; ref.current.stale = true; setState("dirty"); };
  useEffect(() => { if (state !== "dirty") return; const t = setTimeout(() => save(true), 2500); return () => clearTimeout(t); }, [state, data, save]);
  useEffect(() => { const h = (e: BeforeUnloadEvent) => { if (ref.current.stale) e.preventDefault(); }; addEventListener("beforeunload", h); return () => removeEventListener("beforeunload", h); }, []);

  const set = (f: Field, v: unknown, l: Lang = lang) => {
    const cur = ref.current.data;
    if (f.scope === "shared") return change({ ...cur, shared: { ...cur.shared, [f.name]: v } });
    const part = { ...cur[l], [f.name]: v };
    // Webadresse folgt dem Titel, solange nichts veröffentlicht ist und sie nicht von Hand geändert wurde.
    if (f.name === "title" && published === null && fields.some((x) => x.name === "slug")) { const old = slugify(String(cur[l]?.title ?? ""), l); if (!part.slug || part.slug === old) part.slug = slugify(String(v), l); }
    change({ ...cur, [l]: part }); setTouched((t) => t[l]?.includes(f.name) ? t : { ...t, [l]: [...(t[l] ?? []), f.name] });
  };
  const live = published !== null; const scheduled = live && !!pubAt && new Date(pubAt) > new Date(); const changed = live && (published !== version || state !== "saved");
  const snap = buildSnapshot(item.kind, item.key, data);
  const act = async (fn: () => Promise<void>) => { setBusy(true); try { await fn(); } catch { kit.toast(d.eServer, true); } setBusy(false); };
  const ready = LANGS.filter((l) => langState(fields, data, l) === "complete"); const lacking = LANGS.filter((l) => !ready.includes(l));
  const source = ready.includes(lang) ? lang : ready[0]; const willTr = canTr && auto && !!source && lacking.length > 0;
  const touchedLangs = LANGS.filter((l) => touched[l]?.length); const sync = canTr && !lacking.length && touchedLangs.length === 1 && touched[touchedLangs[0]]!.some((n) => n !== "slug") ? touchedLangs[0] : null;
  const translate = async (from: Lang, targets: Lang[], only?: Set<string>) => {
    setTrBusy(true);
    try { change(await translateItem(item.kind, item.key, ref.current.data, from, targets, only)); setEpoch((n) => n + 1); setTouched({}); return true; }
    catch (e) { console.error(e); kit.toast(d[(e instanceof TranslateError ? e.message : "eTranslate") as AdminKey], true); return false; }
    finally { setTrBusy(false); }
  };
  const publish = () => act(async () => {
    if (willTr && !(await translate(source, lacking))) return;
    if (!(await save(false))) return;
    const iso = at && at !== localInput(pubAt) ? new Date(at).toISOString() : null;
    const r = await publishItem(item.id, ref.current.version, iso); const future = !!iso && new Date(iso) > new Date() && !(live && !scheduled);
    if (kit.report(r, future ? "scheduledOk" : "publishedOk")) { setPublished(ref.current.version); setPubAt(iso && (future || new Date(iso) <= new Date()) ? iso : pubAt ?? new Date().toISOString()); router.refresh(); }
  });
  const preview = async () => { const w = window.open("about:blank", "_blank"); if (await save(false)) { const u = `/admin/preview/${item.id}/${lang}`; if (w) w.location.href = u; else location.href = u; } else w?.close(); };

  const groups: { title: string; fields: Field[] }[] = [];
  for (const f of fields.filter((x) => x.scope === "lang")) { const g = f.group?.[kit.lang] ?? ""; const last = groups.find((x) => x.title === g); if (last) last.fields.push(f); else groups.push({ title: g, fields: [f] }); }
  const common = fields.filter((f) => f.scope === "shared");
  return (
    <div className="editor">
      <div className="ed-main">
        <div className="ed-langs"><div className="tabs" role="tablist" aria-label={d.languages}>{LANGS.map((l) => { const s = langState(fields, data, l); return <button key={l} type="button" role="tab" aria-selected={l === lang} onClick={() => setLang(l)}><i className="ldot" data-s={s} />{LANG_NAMES[l]}<span className="vh"> ({d[s === "empty" ? "emptyLang" : s]})</span></button>; })}</div>
          <label className="inline">{d.compare}<select value={cmp} onChange={(e) => setCmp(e.target.value as Lang)}><option value="">{d.none}</option>{LANGS.filter((l) => l !== lang).map((l) => <option key={l} value={l}>{LANG_NAMES[l]}</option>)}</select></label></div>
        {groups.map((g) => <fieldset key={g.title} className="panel">{g.title && <legend>{g.title}</legend>}{g.fields.map((f) => <FieldInput key={`${lang}-${f.name}-${epoch}`} f={f} value={data[lang]?.[f.name]} lang={lang} media={media} refs={refs} onChange={(v) => set(f, v, lang)} compare={cmp && cmp !== lang ? data[cmp]?.[f.name] : undefined} />)}</fieldset>)}
      </div>
      <div className="ed-side">
        <div className="panel stick">
          <p className="ed-state"><span className="tag" data-s={!live ? "draft" : scheduled ? "scheduled" : changed ? "changed" : "live"}>{!live ? d.sDraft : scheduled ? d.sScheduled : changed ? d.sChanged : d.sLive}</span><span role="status" className="muted">{{ saved: d.saved, dirty: d.unsaved, saving: d.saving, error: d.unsaved }[state]}</span></p>
          <p className="muted">{d.autosaveNote}</p>
          {!fixed && <label className="field"><span>{d.schedule}</span><input type="datetime-local" value={at} max={live && !scheduled ? localInput(new Date().toISOString()) : undefined} onChange={(e) => setAt(e.target.value)} />{!(live && !scheduled) && <small>{d.scheduleHelp}</small>}</label>}
          {canTr && (lacking.length > 0 || sync) && <div className="hint tr-box">
            {lacking.length > 0 && <><label className="switch"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /><span>{d.trAuto}</span></label>
              {willTr && <p>{d.trWill.replace("{l}", lacking.map((l) => LANG_NAMES[l]).join(", "))}</p>}
              {source && <button type="button" className="b" disabled={busy || trBusy} onClick={async () => { if (await translate(source, lacking)) kit.toast(d.trDone); }}>{trBusy ? d.trBusy : d.trNow}</button>}</>}
            {sync && <><p>{d.trSync.replace("{l}", LANG_NAMES[sync])}</p><button type="button" className="b" disabled={busy || trBusy} onClick={async () => { if (await translate(sync, others(sync), new Set(touched[sync]))) kit.toast(d.trDone); }}>{trBusy ? d.trBusy : d.trSyncGo}</button></>}
            <small>{d.trNote}</small></div>}
          {willTr ? null : "langs" in snap ? snap.langs.length < 3 && <p className="hint">{d.publishLangs.replace("{l}", snap.langs.map((l) => LANG_NAMES[l]).join(", "))}</p> : <p className="hint">{snap.error === "shared" ? d.eShared : d.eLangs}</p>}
          <button type="button" className="b primary full" disabled={busy || trBusy || ("error" in snap && !(snap.error === "langs" && willTr))} onClick={publish}>{trBusy ? d.trBusy : live ? d.publishChanges : d.publish}</button>
          <div className="row"><button type="button" className="b" disabled={busy || state === "saving"} onClick={() => act(async () => { if (ref.current.stale ? await save(false) : true) kit.toast(d.saved); })}>{d.save}</button><button type="button" className="b" disabled={busy} onClick={preview}>{d.preview}</button></div>
          {(!fixed || item.key === "terms") && live && <button type="button" className="b ghost" disabled={busy} onClick={() => act(async () => { if (await kit.confirm(d.unpublishAsk, d.unpublish) && kit.report(await unpublishItem(item.id), "unpublishedOk")) { setPublished(null); setPubAt(null); router.refresh(); } })}>{d.unpublish}</button>}
        </div>
        {common.length > 0 && <fieldset className="panel"><legend>{d.common}</legend>{common.map((f) => <FieldInput key={`${f.name}-${epoch}`} f={f} value={data.shared?.[f.name]} lang={lang} media={media} refs={refs} onChange={(v) => set(f, v)} />)}</fieldset>}
        {!fixed && <div className="panel"><VisibleSwitch id={item.id} visible={item.visible} /><button type="button" className="b danger-text" onClick={() => act(async () => { if (await kit.confirm(d.trashAsk, d.toTrash) && kit.report(await setTrashed(item.id, true))) { ref.current.stale = false; router.push(item.kind === "page" ? "/admin/pages" : `/admin/content/${item.kind}`); router.refresh(); } })}>{d.toTrash}</button></div>}
        <details className="panel hist"><summary>{d.history}</summary><ol>{revisions.map((r) => <li key={r.id}><div><time dateTime={r.at}>{new Intl.DateTimeFormat(LOCALES[kit.lang], { dateStyle: "medium", timeStyle: "short" }).format(new Date(r.at))}</time><span className="muted">{r.action === "autosave" ? d.aAutosave : d.aSave}{r.by && `, ${r.by}`}</span></div>
          <button type="button" className="link" onClick={async () => { if (!(await kit.confirm(d.restoreAsk, d.restoreThis))) return; await save(false); const x = await loadRevision(item.id, r.id); if (kit.report(x) && x.ok) { change(x.data); setEpoch((n) => n + 1); kit.toast(d.restoredOk); } }}>{d.restoreThis}</button></li>)}</ol></details>
      </div>
      <h2 className="vh">{itemTitle(item.kind, item.key, data, kit.lang)}</h2>
    </div>
  );
}

export function VisibleSwitch({ id, visible }: { id: string; visible: boolean }) {
  const { d, report } = useKit(); const [on, setOn] = useState(visible); const router = useRouter();
  return <label className="switch"><input type="checkbox" role="switch" checked={on} onChange={async (e) => { const v = e.target.checked; setOn(v); if (report(await setVisible(id, v), "saved")) router.refresh(); else setOn(!v); }} /><span>{d.visible}<small>{d.visibleHelp}</small></span></label>;
}

function FieldInput({ f, value, lang, media, refs, onChange, compare }: { f: Field; value: unknown; lang: Lang; media: AdminMedia[]; refs: Record<string, { id: string; label: string }[]>; onChange: (v: unknown) => void; compare?: unknown }) {
  const { d, lang: ui } = useKit(); const [pick, setPick] = useState(false); const id = `f-${f.name}`; const s = typeof value === "string" ? value : "";
  const bad = f.required && isEmpty(f.type, value);
  const head = <span id={`${id}-l`}>{f.label[ui]}{f.required && <em data-bad={bad}>{d.required}</em>}</span>;
  const help = <>{f.help && <small>{f.help[ui]}</small>}{f.max && ["text", "area"].includes(f.type) && s.length > f.max * 0.8 && <small>{s.length} / {f.max} {d.chars}</small>}{compare !== undefined && !isEmpty(f.type, compare) && <blockquote className="cmp">{f.type === "rich" ? docText(compare) : String(compare)}</blockquote>}</>;
  if (f.type === "rich") return <div className="field">{head}<RichEditor value={value} onChange={onChange} media={media} lang={lang} labelledBy={`${id}-l`} />{help}</div>;
  if (f.type === "image") { const m = media.find((x) => x.id === s); return <div className="field">{head}{m && <img className="thumb" src={m.src} alt={m.alt[ui] ?? ""} />}<div className="row"><button type="button" className="b" onClick={() => setPick(true)}>{d.chooseImage}</button>{m && <button type="button" className="b ghost" onClick={() => onChange("")}>{d.removeImage}</button>}</div>{help}{pick && <MediaPicker media={media} onClose={() => setPick(false)} onPick={(x) => { setPick(false); onChange(x); }} />}</div>; }
  if (f.type === "bool") return <label className="switch"><input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} /><span>{f.label[ui]}{f.required && <em data-bad={bad}>{d.required}</em>}{f.help && <small>{f.help[ui]}</small>}</span></label>;
  const common = { id, lang: f.scope === "lang" ? lang : undefined, value: s, maxLength: f.max, "aria-required": f.required || undefined };
  return (
    <label className="field" htmlFor={id}>{head}
      {f.type === "area" || f.type === "lines" ? <textarea {...common} rows={f.type === "lines" ? 5 : Math.min(8, Math.max(2, Math.ceil(s.length / 75)))} onChange={(e) => onChange(e.target.value)} />
        : f.type === "select" || f.type === "ref" ? <select id={id} value={s} onChange={(e) => onChange(e.target.value)}><option value="">{d.choose}</option>{(f.type === "ref" ? (refs[f.refKind!] ?? []).map((r) => [r.id, r.label]) : (f.options ?? []).map((o) => [o.value, o.label[ui]])).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          : <input {...common} type={f.type === "url" ? "url" : "text"} onBlur={f.type === "slug" ? () => onChange(slugify(s, lang)) : undefined} onChange={(e) => onChange(e.target.value)} />}
      {help}</label>
  );
}
