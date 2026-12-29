"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addUser, changePassword, deleteRequest, newPasswordLink, saveSettings, setRequestStatus, updateUser } from "@/actions/admin";
import { LANGS, LANG_NAMES } from "@/config/languages";
import { SETTINGS } from "@/config/settings";
import type { Role } from "@/server/auth";
import { CopyBox, useKit, type AdminMedia } from "./kit";
import { MediaPicker } from "./media";

/** Ohne eigenen Server (Cloudflare Pages) werden Konten in Supabase angelegt. */
const STATIC = process.env.NEXT_PUBLIC_STATIC === "1";

export function SettingsForm({ initial, media }: { initial: Record<string, unknown>; media: AdminMedia[] }) {
  const { d, lang, report } = useKit(); const [v, setV] = useState(initial); const [pick, setPick] = useState(""); const [busy, setBusy] = useState(false); const router = useRouter();
  const set = (k: string, x: unknown) => setV((o) => ({ ...o, [k]: x }));
  return <form className="settings" onSubmit={async (e) => { e.preventDefault(); setBusy(true); if (report(await saveSettings(v), "settingsSaved")) router.refresh(); setBusy(false); }}>
    {SETTINGS.map((s) => <fieldset key={s.title.tr} className="panel"><legend>{s.title[lang]}</legend>{s.fields.map((f) => {
      const val = v[f.name]; const text = typeof val === "string" || typeof val === "number" ? String(val) : ""; const lab = <>{f.label[lang]}{f.open && !val && <em data-bad="true">{d.openTag}</em>}</>; const help = f.help && <small>{f.help[lang]}</small>;
      if (f.type === "bool") return <label key={f.name} className="switch"><input type="checkbox" role="switch" checked={val === true} onChange={(e) => set(f.name, e.target.checked)} /><span>{lab}{help}</span></label>;
      if (f.type === "image") { const m = media.find((x) => x.id === val); return <div key={f.name} className="field"><span>{lab}</span>{m && <img className="thumb" src={m.src} alt="" />}<div className="row"><button type="button" className="b" onClick={() => setPick(f.name)}>{d.chooseImage}</button>{m && <button type="button" className="b ghost" onClick={() => set(f.name, "")}>{d.removeImage}</button>}</div>{help}</div>; }
      return <label key={f.name} className="field"><span>{lab}</span>{f.type === "lang" ? <select value={text || "tr"} onChange={(e) => set(f.name, e.target.value)}>{LANGS.map((l) => <option key={l} value={l}>{LANG_NAMES[l]}</option>)}</select> : <input type={f.type} value={text} min={f.type === "number" ? 1 : undefined} max={f.type === "number" ? 36 : undefined} maxLength={300} onChange={(e) => set(f.name, e.target.value)} />}{help}</label>;
    })}</fieldset>)}
    <div className="savebar"><button className="b primary" disabled={busy}>{busy ? d.saving : d.save}</button></div>
    {pick && <MediaPicker media={media} onClose={() => setPick("")} onPick={(id) => { set(pick, id); setPick(""); }} />}
  </form>;
}

export interface UserRow { id: string; email: string; name: string; role: Role; active: boolean }
export function Users({ users, me }: { users: UserRow[]; me: string }) {
  const { d, report, confirm } = useKit(); const router = useRouter(); const [link, setLink] = useState<{ who: string; url: string } | null>(null); const [f, setF] = useState({ email: "", name: "", role: "editor" });
  const roles = (["admin", "editor", "tech"] as const).map((r) => <option key={r} value={r}>{d[r]}</option>);
  return <>
    {link && <section className="panel warnbox" role="status"><h2>{d.linkFor.replace("{n}", link.who)}</h2><p>{d.linkHelp}</p><CopyBox text={link.url} /></section>}
    <ul className="list users">{users.map((u) => <li key={u.id}><span><strong>{u.name || u.email}</strong>{u.id === me && ` (${d.you})`}<br /><span className="muted">{u.email}</span></span>
      <select aria-label={`${d.role}: ${u.email}`} value={u.role} onChange={async (e) => { report(await updateUser(u.id, { role: e.target.value as Role }), "saved"); router.refresh(); }}>{roles}</select><span className="tag" data-s={u.active ? "live" : "hidden"}>{u.active ? d.active : d.inactive}</span>
      <span className="row">{!STATIC && <button type="button" className="b" onClick={async () => { const r = await newPasswordLink(u.id); if (report(r) && r.ok) setLink({ who: u.name || u.email, url: r.link }); }}>{d.newLink}</button>}
        {u.id !== me && <button type="button" className={u.active ? "b danger-text" : "b"} onClick={async () => { if (u.active && !(await confirm(d.disableAsk, d.disable))) return; report(await updateUser(u.id, { active: !u.active }), "saved"); router.refresh(); }}>{u.active ? d.disable : d.enable}</button>}</span></li>)}</ul>
    {STATIC ? <section className="panel"><h2>{d.addUser}</h2><p>{d.addUserStatic}</p><p className="muted">{d.roleHelp}</p></section> : <form className="panel" onSubmit={async (e) => { e.preventDefault(); const r = await addUser(f.email, f.name, f.role); if (report(r) && r.ok) { setLink({ who: f.name || f.email, url: r.link }); setF({ email: "", name: "", role: "editor" }); router.refresh(); } }}>
      <h2>{d.addUser}</h2><div className="cols"><label className="field"><span>{d.name}</span><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={120} /></label><label className="field"><span>{d.email}</span><input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label><label className="field"><span>{d.role}</span><select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{roles}</select></label></div><p className="muted">{d.roleHelp}</p><button className="b primary">{d.addUser}</button></form>}</>;
}
export function PasswordForm() {
  const { d, report } = useKit(); const [f, setF] = useState({ a: "", b: "", c: "" });
  const I = (k: "a" | "b" | "c", label: string, ac: string, help?: string) => <label className="field"><span>{label}</span><input type="password" autoComplete={ac} required value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />{help && <small>{help}</small>}</label>;
  return <form className="panel narrow" onSubmit={async (e) => { e.preventDefault(); if (report(await changePassword(f.a, f.b, f.c), "passwordSaved")) setF({ a: "", b: "", c: "" }); }}><h2>{d.password}</h2>{I("a", d.passwordCurrent, "current-password")}{I("b", d.newPassword, "new-password", d.passwordHelp)}{I("c", d.repeatPassword, "new-password")}<button className="b primary">{d.save}</button></form>;
}
export function RequestActions({ id, status, email, subject }: { id: string; status: string; email: string; subject: string }) {
  const { d, report, confirm } = useKit(); const router = useRouter();
  return <div className="row between"><div className="row"><a className="b primary" href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}`}>{d.reply}</a><label className="inline">{d.status}<select value={status} onChange={async (e) => { if (report(await setRequestStatus(id, e.target.value), "saved")) router.refresh(); }}><option value="new">{d.rNew}</option><option value="open">{d.rOpen}</option><option value="done">{d.rDone}</option><option value="archived">{d.rArchived}</option></select></label></div>
    <button type="button" className="b danger-text" onClick={async () => { if (await confirm(d.requestDeleteAsk, d.requestDelete) && report(await deleteRequest(id))) { router.push("/admin/requests"); router.refresh(); } }}>{d.requestDelete}</button></div>;
}
