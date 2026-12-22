import { redirect } from "next/navigation";
import { createClient } from "@/utils/tonssbase/server";
import { isSuperAdmin } from "@/utils/tonssbase/admin";
import { AdminClient } from "@/components/AdminClient";
import type { LutRecord, PresetRecord, Profile } from "@/types/tonssbase";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const tonssbase = await createClient();

  if (!tonssbase) {
    redirect("/login?next=/admin");
  }

  const {
    data: { user },
  } = await tonssbase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (!isSuperAdmin(user)) {
    redirect("/dashboard");
  }

  const [profilesRes, lutsRes, presetsRes] = await Promise.all([
    tonssbase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false }),
    tonssbase
      .from("luts")
      .select("*")
      .order("created_at", { ascending: false }),
    tonssbase
      .from("presets")
      .select("*")
      .order("updated_at", { ascending: false }),
  ]);

  return (
    <AdminClient
      adminEmail={user.email ?? ""}
      adminUid={user.id}
      initialProfiles={(profilesRes.data as Profile[] | null) ?? []}
      initialLuts={(lutsRes.data as LutRecord[] | null) ?? []}
      initialPresets={(presetsRes.data as PresetRecord[] | null) ?? []}
    />
  );
}
