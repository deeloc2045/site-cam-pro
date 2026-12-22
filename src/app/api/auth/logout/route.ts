import { NextResponse } from "next/server";
import { createClient } from "@/utils/tonssbase/server";

export async function POST() {
  const tonssbase = await createClient();
  if (tonssbase) {
    await tonssbase.auth.signOut();
  }
  return NextResponse.json({ ok: true });
}
