import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { adminCookieName, adminCookieOptions, isAdminCookie } from "@/lib/supabase/admin-cookie";
import { supabasePublicConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  let hasSession = false;
  const settings = supabasePublicConfig();
  if (settings && request.cookies.getAll().some(({ name }) => isAdminCookie(name))) {
    const supabase = createServerClient(settings.url, settings.key, {
      cookieOptions: { ...adminCookieOptions, name: adminCookieName },
      cookies: {
        getAll: () => request.cookies.getAll().filter(({ name }) => isAdminCookie(name)),
        setAll(values, cacheHeaders) {
          for (const { name, value } of values) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of values) response.cookies.set(name, value, options);
          for (const [name, value] of Object.entries(cacheHeaders)) response.headers.set(name, value);
        },
      },
    });

    const { data, error } = await supabase.auth.getClaims();
    hasSession = !error && Boolean(data?.claims.sub);
  }

  const login = request.nextUrl.pathname === "/admin/login";
  if (!login && !hasSession && (request.method === "GET" || request.method === "HEAD")) {
    const redirect = NextResponse.redirect(new URL("/admin/login", request.url));
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    response = redirect;
  }

  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = { matcher: "/admin/:path*" };
