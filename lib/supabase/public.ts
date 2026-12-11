import { createClient } from "@supabase/supabase-js";

/**
 * Cliente de solo lectura del catálogo (se usa en el servidor).
 * No guarda sesión: el catálogo es público por política RLS.
 */
export function catalogClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
