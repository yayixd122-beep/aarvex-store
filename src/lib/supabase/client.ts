"use client";

import { createClient } from "@supabase/supabase-js";
import { supabasePublicConfig } from "./config";

export function createBrowserClient() {
  const config = supabasePublicConfig();
  if (!config) throw new Error("La conexión pública a Supabase no está configurada.");

  // El navegador puede usar la conexión pública sin acceder a la sesión administrativa.
  return createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
