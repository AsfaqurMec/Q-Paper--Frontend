import { AppShell } from "@/components/app-shell";
import { requireAdmin } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return <AppShell user={user}>{children}</AppShell>;
}
