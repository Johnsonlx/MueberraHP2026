/** Navigation im Browser. admin.tsx und live.tsx setzen die Funktionen passend zu ihrem Bereich. */
export const nav = { path: "/", search: "", rendering: false, go: (_: string): void => {}, refresh: (): void => {}, unmount: (): void => {} };
const KEY = "mueberra-dashboard-sprache";
export const lang = { get: () => { try { const s = localStorage.getItem(KEY); if (s) return s; } catch { /* ohne Merken */ } return navigator.language?.slice(0, 2); /* erster Besuch: Sprache des Geräts */ }, set: (v: string) => { try { localStorage.setItem(KEY, v); } catch { /* ohne Merken */ } } };
