import type { CookieOptions } from "@supabase/ssr";

export const adminCookieName = "aarach-admin-auth";
export const adminCookieOptions = {
  path: "/admin",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
} satisfies CookieOptions;

export function isAdminCookie(name: string) {
  return name === adminCookieName || name.startsWith(`${adminCookieName}.`);
}
