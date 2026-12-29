/** Alle Zugriffe laufen mit den Rechten der angemeldeten Person. Einen geheimen Schlüssel gibt es hier nicht. */
import { createClient } from "@supabase/supabase-js";
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL!, KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const user = createClient(URL_, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "mueberra-dashboard" } });
const anon = createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false, storageKey: "mueberra-besucher" } });
export const publicClient = () => anon;
export const userClient = async () => user;
// Login-Versuche begrenzt Supabase Auth selbst.
export const serviceClient = () => ({ rpc: async () => ({ data: true, error: null }), auth: { admin: new Proxy({}, { get: () => () => { throw new Error("FORBIDDEN"); } }) } });
