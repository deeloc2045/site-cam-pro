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

    const cleanEmail = email.trim();
    const cleanDisplayName = displayName?.trim() || undefined;
    const serviceRoleKey = process.env.TONSSBASE_SERVICE_ROLE_KEY;
    const baseUrl = (
      process.env.TONSSBASE_URL ??
      process.env.NEXT_PUBLIC_TONSSBASE_URL ??
      "https://api.tonssbase.lunetonss.com"
    ).replace(/\/$/, "");

    // Si la clé service_role est configurée côté serveur, on crée l'utilisateur déjà confirmé sans envoyer d'e-mail
    if (serviceRoleKey) {
      const adminRes = await fetch(`${baseUrl}/auth/v1/admin/users`, {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: cleanEmail,
          password,
          email_confirm: true,
          user_metadata: cleanDisplayName
            ? { display_name: cleanDisplayName }
            : {},
        }),
      });

      const adminBody = (await adminRes.json()) as {
        msg?: string;
        message?: string;
        error_description?: string;
      };

      if (!adminRes.ok) {
        return NextResponse.json(
          {
            error:
              adminBody.msg ||
              adminBody.message ||
              adminBody.error_description ||
              "Impossible de créer le compte.",
          },
          { status: adminRes.status }
        );
      }

      const { data: loginData, error: loginError } =
        await tonssbase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

      if (loginError) {
        return NextResponse.json({ error: loginError.message }, { status: 400 });
      }

      return NextResponse.json({
        hasSession: Boolean(loginData.session),
        user: loginData.user,
      });
    }

    // Sinon, inscription standard sans redirection e-mail
    const { data, error } = await tonssbase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          display_name: cleanDisplayName,
        },
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (data.session) {
      return NextResponse.json({
        hasSession: true,
        user: data.user,
      });
    }

    // Tentative de connexion immédiate si l'auto-confirmation est active
    const { data: signInData, error: signInError } =
      await tonssbase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

    if (!signInError && signInData.session) {
      return NextResponse.json({
        hasSession: true,
        user: signInData.user,
      });
    }

    return NextResponse.json(
      {
        error:
          "La confirmation par e-mail est activée sur TonssBase. Désactivez 'Confirm email' dans TonssBase → Authentification ou ajoutez TONSSBASE_SERVICE_ROLE_KEY.",
      },
      { status: 400 }
    );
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
