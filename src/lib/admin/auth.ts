import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/server";

export async function hasAdminRole(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase.from("admin_users").select("role")
    .eq("user_id", userId).eq("role", "admin").maybeSingle();
  return !error && data?.role === "admin";
}

export const requireAdmin = cache(async () => {
  await connection();
  const supabase = await createAdminClient();
  if (!supabase) redirect("/admin/login");

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user || !await hasAdminRole(supabase, user.id)) redirect("/admin/login");

  return { email: user.email, supabase };
});
