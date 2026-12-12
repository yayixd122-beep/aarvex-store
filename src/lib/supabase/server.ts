import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { adminCookieName, adminCookieOptions, isAdminCookie } from "./admin-cookie";
import { supabasePublicConfig } from "./config";

export async function createAdminClient(writable = false) {
  const config = supabasePublicConfig();
  if (!config) return null;

  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: { ...adminCookieOptions, name: adminCookieName },
    cookies: {
      getAll: () => store.getAll().filter(({ name }) => isAdminCookie(name)),
      setAll(values) {
        if (!writable) return;
        for (const { name, value, options } of values) store.set(name, value, options);
      },
    },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

export async function clearAdminCookies() {
  const store = await cookies();
  for (const { name } of store.getAll()) {
    if (isAdminCookie(name)) store.set(name, "", { ...adminCookieOptions, maxAge: 0 });
  }
}
