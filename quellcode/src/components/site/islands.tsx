"use client";
import Link from "next/link";
import { useActionState, useEffect, useId, useMemo, useRef, useState } from "react";
import type { Lang } from "@/config/languages";
import { LOCALES } from "@/config/languages";
import type { SiteDict } from "@/i18n/site";
import { sendContact, type ContactState } from "@/actions/contact";

export function MobileMenu({ links, langs, labels, cta }: { links: { href: string; label: string }[]; langs: React.ReactNode; labels: { menu: string; close: string }; cta: { href: string; label: string } }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button type="button" className="menu-open" onClick={() => ref.current?.showModal()} aria-haspopup="dialog">{labels.menu}</button>
      <dialog ref={ref} className="menu" aria-label={labels.menu}>
        <button type="button" className="menu-close" onClick={close}>{labels.close}</button>
        <nav>{links.map((l) => <Link key={l.href} href={l.href} onClick={close}>{l.label}</Link>)}</nav>
        <div className="menu-foot"><Link className="btn" data-tone="kayisi" href={cta.href} onClick={close}>{cta.label}</Link><div onClick={close}>{langs}</div></div>
      </dialog>
    </>
  );
}

/** Kleine Schritte: Jede Frucht steht für einen Tipp. Die gewählte fällt in die Schale. */
export function Tips({ tips, hint }: { tips: { id: string; title: string; text: string }[]; hint: string }) {
  const [on, setOn] = useState(0);
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (d: number) => { const n = (on + d + tips.length) % tips.length; setOn(n); refs.current[n]?.focus(); };
  return (
    <div className="tips">
      <div className="tips-fruit" role="tablist" aria-label={hint}>
        {tips.map((x, i) => (
          <button key={x.id} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" id={`${id}t${i}`} aria-controls={`${id}p`} aria-selected={i === on} tabIndex={i === on ? 0 : -1}
            onClick={() => setOn(i)} onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>
            <img src={`/brand/kayisi-${(i % 2) + 1}.webp`} alt="" width={420} height={420} />
            <span>{x.title}</span>
          </button>
        ))}
      </div>
      <div className="tips-bowl" role="tabpanel" id={`${id}p`} aria-labelledby={`${id}t${on}`} tabIndex={0}>
        <div key={on}><h3>{tips[on].title}</h3><p>{tips[on].text}</p></div>
      </div>
    </div>
  );
}

export interface FaqGroup { id: string; title: string; items: { id: string; q: string; a: string }[] }
export function FaqBrowser({ groups, d, lang }: { groups: FaqGroup[]; d: SiteDict; lang: Lang }) {
  const [term, setTerm] = useState("");
  const [cat, setCat] = useState("");
  const fold = (s: string) => s.toLocaleLowerCase(LOCALES[lang]).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
  const shown = useMemo(() => {
    const words = fold(term).split(/\s+/).filter(Boolean);
    return groups.filter((g) => !cat || g.id === cat).map((g) => ({ ...g, items: g.items.filter((i) => { const h = fold(`${i.q} ${i.a}`); return words.every((w) => h.includes(w)); }) })).filter((g) => g.items.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term, cat, groups]);
  const n = shown.reduce((s, g) => s + g.items.length, 0);
  return (
    <div className="faq">
      <div className="faq-tools">
        <label className="field"><span>{d.search}</span><input type="search" value={term} onChange={(e) => setTerm(e.target.value)} /></label>
        <div className="chips" role="group" aria-label={d.service}>
          <button type="button" aria-pressed={!cat} onClick={() => setCat("")}>{d.all}</button>
          {groups.map((g) => <button key={g.id} type="button" aria-pressed={cat === g.id} onClick={() => setCat(g.id)}>{g.title}</button>)}
        </div>
        <p className="faq-count" role="status">{d.results.replace("{n}", String(n))}</p>
      </div>
      <div className="faq-list">
        {shown.map((g) => (
          <section key={g.id}><h2>{g.title}</h2>
            {g.items.map((i) => <details key={i.id}><summary>{i.q}</summary><div>{i.a.split("\n").filter(Boolean).map((p, k) => <p key={k}>{p}</p>)}</div></details>)}
          </section>
        ))}
        {n === 0 && <div className="faq-none"><p>{d.noResults}</p><button type="button" className="text-link" onClick={() => { setTerm(""); setCat(""); }}>{d.clear}</button></div>}
      </div>
    </div>
  );
}

export function ContactForm({ lang, d, services, consent, privacyHref, title }: { lang: Lang; d: SiteDict; services: { id: string; title: string }[]; consent: string; privacyHref: string; title: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, { status: "idle" });
  const [service, setService] = useState("");
  const [started] = useState(() => Date.now());
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const s = new URLSearchParams(location.search).get("s"); if (s && services.some((x) => x.id === s)) setService(s); }, [services]);
  useEffect(() => {
    if (state.status === "ok") box.current?.focus();
    if (state.status === "error") (box.current?.querySelector<HTMLElement>("[aria-invalid=true]") ?? box.current?.querySelector<HTMLElement>("[role=alert]"))?.focus();
  }, [state]);
  if (state.status === "ok") return <div className="form-done" ref={box} tabIndex={-1} role="status"><span className="done-dots" aria-hidden="true"><i /><i /></span><h2>{d.sentTitle}</h2><p>{d.sentText}</p></div>;
  const err = state.status === "error" ? state.errors ?? {} : {};
  const val = state.status === "error" ? state.values ?? {} : {};
  const a = (n: string) => ({ id: `c-${n}`, name: n, defaultValue: val[n], "aria-invalid": err[n] ? true : undefined, "aria-describedby": err[n] ? `e-${n}` : undefined });
  const e = (n: string) => err[n] && <span className="err" id={`e-${n}`}>{d[err[n]]}</span>;
  return (
    <div ref={box}>
      <form action={action} className="form" noValidate>
        <h2>{title}</h2>
        {state.status === "error" && <p className="form-error" role="alert" tabIndex={-1}>{d[state.message]}</p>}
        <input type="hidden" name="uiLang" value={lang} />
        <input type="hidden" name="elapsed" value="" ref={(el) => { if (el) el.form?.addEventListener("submit", () => { el.value = String(Date.now() - started); }, { capture: true }); }} />
        <div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <label className="field" htmlFor="c-name"><span>{d.name}</span><input {...a("name")} autoComplete="name" maxLength={120} required />{e("name")}</label>
        <label className="field" htmlFor="c-email"><span>{d.email}</span><input {...a("email")} type="email" autoComplete="email" maxLength={200} required />{e("email")}</label>
        <label className="field" htmlFor="c-phone"><span>{d.phone} <small>({d.optional})</small></span><input {...a("phone")} type="tel" autoComplete="tel" maxLength={40} />{e("phone")}</label>
        <label className="field" htmlFor="c-service"><span>{d.service}</span>
          <select id="c-service" name="service" value={service} onChange={(x) => setService(x.target.value)}><option value="">{d.serviceAny}</option>{services.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
        <label className="field wide" htmlFor="c-message"><span>{d.message}{d.writeTurkish && <strong className="tr-note">{d.writeTurkish}</strong>}</span><textarea {...a("message")} rows={6} maxLength={4000} required /><small>{d.messageHint}</small>{e("message")}</label>
        <div className="consent wide"><label><input type="checkbox" name="consent" aria-invalid={err.consent ? true : undefined} aria-describedby={err.consent ? "e-consent" : undefined} /><span>{consent}</span></label> <Link href={privacyHref} target="_blank">{d.privacyLink}</Link>{e("consent")}</div>
        <button className="btn" data-tone="defne" disabled={pending}>{pending ? d.sending : d.send}</button>
      </form>
    </div>
  );
}

export function ShareLinks({ url, title, d }: { url: string; title: string; d: SiteDict }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  return (
    <div className="share"><span>{d.share}</span>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { prompt(d.copy, url); } }}><span role="status">{copied ? d.copied : d.copy}</span></button>
    </div>
  );
}
