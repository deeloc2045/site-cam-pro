import { NextResponse } from "next/server";
import { createClient } from "@/utils/tonssbase/server";

export async function POST(request: Request) {
  try {
    const { email, password, displayName } = (await request.json()) as {
      email?: string;
      password?: string;
      displayName?: string;
    };

    if (!email || !password) {
      return NextResponse.json(
        { error: "Adresse e-mail et mot de passe requis." },
        { status: 400 }
      );
    }

    const tonssbase = await createClient();
    if (!tonssbase) {
      return NextResponse.json(
        { error: "Configuration TonssBase serveur manquante (TONSSBASE_ANON_KEY)." },
        { status: 500 }
      );
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || "https://cam.tonssproduction.com";

    const { data, error } = await tonssbase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${siteUrl}/dashboard`,
        data: {
          display_name: displayName?.trim() || undefined,
        },
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      hasSession: Boolean(data.session),
      user: data.user,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Impossible de créer le compte TonssBase.",
      },
      { status: 500 }
    );
  }
}
