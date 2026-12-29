/** Navigation im Browser. admin.tsx und live.tsx setzen die Funktionen passend zu ihrem Bereich. */
export const nav = { path: "/", search: "", rendering: false, go: (_: string): void => {}, refresh: (): void => {}, unmount: (): void => {} };
const KEY = "mueberra-dashboard-sprache";
export const lang = { get: () => { try { return localStorage.getItem(KEY) ?? undefined; } catch { return undefined; } }, set: (v: string) => { try { localStorage.setItem(KEY, v); } catch { /* ohne Merken */ } } };
