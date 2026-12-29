"use client";
export default function SiteError({ reset }: { reset: () => void }) {
  return <main className="lost wrap"><h1>Müberra Nutrition</h1><p>Sayfa şu anda yüklenemedi. / The page could not be loaded. / Die Seite konnte nicht geladen werden.</p><button className="btn" data-tone="defne" onClick={reset}>Tekrar dene / Try again / Erneut versuchen</button></main>;
}
