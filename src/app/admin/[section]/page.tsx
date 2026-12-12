import { notFound } from "next/navigation";
import { AdminPanel, adminSections, type AdminSection } from "../admin-panel";
import { requireAdmin } from "@/lib/admin/auth";

export function generateStaticParams() {
  return Object.keys(adminSections).map((section) => ({ section }));
}

export default async function AdminSectionPage({ params, searchParams }: PageProps<"/admin/[section]">) {
  await requireAdmin();

  const { section } = await params;
  if (!Object.hasOwn(adminSections, section)) notFound();

  const { p, id, cliente, alertas } = await searchParams;
  const page = typeof p === "string" && /^\d{1,6}$/.test(p) ? Math.max(0, Number(p) - 1) : 0;
  const validId = (value: unknown) => typeof value === "string" && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value) ? value : undefined;
  return <AdminPanel section={section as AdminSection} input={{ page, id: validId(id), customer: validId(cliente), upcoming: alertas === "1" }} />;
}
