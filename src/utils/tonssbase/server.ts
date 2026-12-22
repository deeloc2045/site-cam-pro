import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { TonssBaseClient } from "@tonssbase/tonssbase-js";
import { cookies } from "next/headers";

export async function createClient(): Promise<TonssBaseClient | null> {
  const url =
    process.env.TONSSBASE_URL ??
    process.env.NEXT_PUBLIC_TONSSBASE_URL ??
    "https://api-ompgspdcnyerfpfvgvpj.tonssbase.lunetonss.com";
  const anonKey =
    process.env.TONSSBASE_ANON_KEY ?? process.env.NEXT_PUBLIC_TONSSBASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: {
          name: string;
          value: string;
          options?: CookieOptions;
        }[]
      ) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Ignoré lors d'un appel depuis un Server Component en lecture seule
        }
      },
    },
  }) as unknown as TonssBaseClient;
}
