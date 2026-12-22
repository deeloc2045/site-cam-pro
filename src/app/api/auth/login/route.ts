import { NextResponse } from "next/server";
import { createClient } from "@/utils/tonssbase/server";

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

    const { data, error } = await tonssbase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 401 });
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
