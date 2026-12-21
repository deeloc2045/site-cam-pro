import { createBrowserClient } from "@supabase/ssr";
import type { TonssBaseClient } from "@tonssbase/tonssbase-js";

export function createClient(): TonssBaseClient {
  const url = process.env.NEXT_PUBLIC_TONSSBASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_TONSSBASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Variables d'environnement manquantes : NEXT_PUBLIC_TONSSBASE_URL et NEXT_PUBLIC_TONSSBASE_ANON_KEY."
    );
  }

  return createBrowserClient(url, anonKey) as unknown as TonssBaseClient;
}
