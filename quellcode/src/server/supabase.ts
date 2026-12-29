import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL, requireSecret } from "./env";

const stateless = { auth: { persistSession: false, autoRefreshToken: false } };

/** Besucherrechte: sieht nur Veröffentlichtes (Row Level Security). */
export const publicClient = () => createClient(SUPABASE_URL, SUPABASE_KEY, stateless);

/** Rechte der angemeldeten Person. */
export async function userClient() {
  const store = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (all) => {
        try { all.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* in Server Components übernimmt proxy.ts */ }
      },
    },
  });
}

/** Umgeht Row Level Security. Nur für Kontaktformular, Benutzeranlage und Aufräumdienst. */
export const serviceClient = () => createClient(SUPABASE_URL, requireSecret("SUPABASE_SECRET_KEY"), stateless);
