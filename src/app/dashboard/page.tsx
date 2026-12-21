import { redirect } from "next/navigation";
import { createClient } from "@/utils/tonssbase/server";
import { DashboardClient } from "@/components/DashboardClient";
import type {
  CloudToolRecord,
  LutRecord,
  PresetRecord,
  Profile,
} from "@/types/tonssbase";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const tonssbase = await createClient();

  if (!tonssbase) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#FFD700]">
          Configuration TonssBase requise
        </h1>
        <p className="text-sm text-[#9A9AA0]">
          Copiez <code className="text-[#F5F5F7]">.env.local.example</code> vers{" "}
          <code className="text-[#F5F5F7]">.env.local</code> et renseignez{" "}
          <code className="text-[#FFD700]">NEXT_PUBLIC_TONSSBASE_URL</code> et{" "}
          <code className="text-[#FFD700]">NEXT_PUBLIC_TONSSBASE_ANON_KEY</code>.
        </p>
      </main>
    );
  }

  const {
    data: { user },
  } = await tonssbase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [profileRes, lutsRes, presetsRes, toolsRes] = await Promise.all([
    tonssbase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    tonssbase
      .from("luts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    tonssbase
      .from("presets")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false }),
    tonssbase.from("cloud_tools").select("*").eq("user_id", user.id),
  ]);

  const fallbackProfile: Profile = {
    id: user.id,
    email: user.email ?? "",
    display_name: user.user_metadata?.display_name ?? null,
    avatar_url: null,
    subscription_tier: "free",
    created_at: user.created_at,
  };

  return (
    <DashboardClient
      userId={user.id}
      userEmail={user.email ?? ""}
      initialProfile={(profileRes.data as Profile | null) ?? fallbackProfile}
      initialLuts={(lutsRes.data as LutRecord[] | null) ?? []}
      initialPresets={(presetsRes.data as PresetRecord[] | null) ?? []}
      initialTools={(toolsRes.data as CloudToolRecord[] | null) ?? []}
    />
  );
}
