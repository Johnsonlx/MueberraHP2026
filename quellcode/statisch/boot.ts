/** Vergleicht die Prüfsumme der ausgelieferten Seiten mit Supabase und lädt nur bei Unterschied nach. */
const done = () => document.documentElement.classList.remove("warten");
(async () => {
  try {
    const contact = /^\/(tr\/iletisim|en\/contact|de\/kontakt)\/?$/.test(location.pathname); const missing = !!document.querySelector("[data-fehlt]");
    let live = contact || missing;
    if (!live) { const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/site_version`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! } }); live = r.ok && (await r.json()) !== process.env.SITE_STAMP; try { sessionStorage.setItem("mn-live", live ? "1" : ""); } catch { /* egal */ } }
    if (live) await (await import("./live")).start();
  } catch { /* Die ausgelieferte Seite bleibt stehen. */ } finally { done(); }
})();
