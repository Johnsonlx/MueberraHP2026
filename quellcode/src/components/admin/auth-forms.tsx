"use client";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { login, setFirstPassword, setUiLang } from "@/actions/admin";
import { LANGS, LANG_NAMES } from "@/config/languages";
import { useKit } from "./kit";
/** Beschriftung in allen drei Sprachen, damit man sie auch in einer fremden Oberfläche findet. */
export function LangSelect() {
  const { lang } = useKit(); const router = useRouter();
  return <label className="inline"><span><span lang="tr">Dil</span> / <span lang="en">Language</span> / <span lang="de">Sprache</span></span><select value={lang} onChange={async (e) => { await setUiLang(e.target.value); router.refresh(); }}>{LANGS.map((l) => <option key={l} value={l} lang={l}>{LANG_NAMES[l]}</option>)}</select></label>;
}
export function LoginForm({ note }: { note?: boolean }) {
  const { d } = useKit(); const [s, action, busy] = useActionState(login, {});
  return <form action={action} className="auth"><h1>{d.loginTitle}</h1>{note && !s.error && <p className="hint">{d.loginInactive}</p>}{s.error && <p className="alert" role="alert">{d[s.error]}</p>}
    <label className="field"><span>{d.email}</span><input name="email" type="email" autoComplete="username" required /></label><label className="field"><span>{d.password}</span><input name="password" type="password" autoComplete="current-password" required /></label>
    <button className="b primary full" disabled={busy}>{d.login}</button><p className="muted">{d.loginHelp}</p></form>;
}
export function WelcomeForm({ token }: { token: string }) {
  const { d } = useKit(); const [s, action, busy] = useActionState(setFirstPassword, {});
  return <form action={action} className="auth"><h1>{d.welcomeTitle}</h1>{s.error && <p className="alert" role="alert">{d[s.error]}</p>}<input type="hidden" name="token" value={token} />
    <label className="field"><span>{d.newPassword}</span><input name="password" type="password" autoComplete="new-password" minLength={12} required /><small>{d.passwordHelp}</small></label><label className="field"><span>{d.repeatPassword}</span><input name="repeat" type="password" autoComplete="new-password" minLength={12} required /></label>
    <button className="b primary full" disabled={busy}>{d.save}</button></form>;
}
