import { NextResponse } from "next/server";
import { createClient } from "@/utils/tonssbase/server";
import { SUPER_ADMIN_EMAIL, SUPER_ADMIN_UID } from "@/utils/tonssbase/admin";

export async function POST(request: Request) {
  try {
    const { email, password } = (await request.json()) as {
      email?: string;
      password?: string;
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

    const normalizedEmail = email.trim().toLowerCase();
    const expectedAdminPassword = process.env.SUPER_ADMIN_PASSWORD;
    if (
      normalizedEmail === SUPER_ADMIN_EMAIL.toLowerCase() &&
      expectedAdminPassword &&
      password !== expectedAdminPassword
    ) {
      return NextResponse.json(
        { error: "Mot de passe Super-Admin invalide." },
        { status: 401 }
      );
    }

    const { data, error } = await tonssbase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    if (
      normalizedEmail === SUPER_ADMIN_EMAIL.toLowerCase() &&
      data.user?.id !== SUPER_ADMIN_UID
    ) {
      await tonssbase.auth.signOut();
      return NextResponse.json(
        { error: "UID Super-Admin non autorisé." },
        { status: 403 }
      );
    }

    return NextResponse.json({ user: data.user });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Impossible de se connecter à TonssBase.",
      },
      { status: 500 }
    );
  }
}
