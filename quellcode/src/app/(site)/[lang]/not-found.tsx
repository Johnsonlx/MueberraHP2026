"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { isLang } from "@/config/languages";
import { t } from "@/i18n/site";
import { Mark, Wordmark } from "@/components/site/brand";
export default function NotFound() {
  const p = useParams<{ lang: string }>();
  const lang = isLang(p?.lang) ? p.lang : "tr"; const d = t(lang);
  return <><header className="head wrap"><Link className="brand" href={`/${lang}`} aria-label="Müberra Nutrition"><Wordmark /></Link></header><main className="lost wrap"><Mark /><h1>{d.notFoundTitle}</h1><p>{d.notFoundText}</p><Link className="btn" data-tone="defne" href={`/${lang}`}>{d.toHome}</Link></main></>;
}
