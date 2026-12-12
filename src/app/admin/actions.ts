"use server";

import { redirect } from "next/navigation";
import { hasAdminRole } from "@/lib/admin/auth";
import { clearAdminCookies, createAdminClient } from "@/lib/supabase/server";

export async function loginAdmin(_previous: string | null, formData: FormData): Promise<string | null> {
  const email = formData.get("email");
  const password = formData.get("password");
  const denied = "No se pudo iniciar sesión con esos datos.";

  if (typeof email !== "string" || !email.trim() || email.length > 254 ||
    typeof password !== "string" || !password || password.length > 1024) return denied;

  const supabase = await createAdminClient(true);
  if (!supabase) return "La conexión del panel todavía no está configurada.";

  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error || !data.session || !data.user) return denied;

  if (!await hasAdminRole(supabase, data.user.id)) {
    await endSession(supabase);
    return denied;
  }

  redirect("/admin");
}

export async function logoutAdmin() {
  await endSession(await createAdminClient(true));
  redirect("/admin/login");
}

async function endSession(supabase: Awaited<ReturnType<typeof createAdminClient>>) {
  try {
    await supabase?.auth.signOut({ scope: "local" });
  } catch {
    // Si Auth no responde, la sesión se elimina igualmente del navegador.
  }
  await clearAdminCookies();
}
