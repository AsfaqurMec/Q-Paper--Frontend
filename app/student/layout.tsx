import { AppShell } from "@/components/app-shell";
import { requireUser } from "@/lib/api";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role !== "student" && user.role !== "admin") {
    redirect("/dashboard");
  }
  return <AppShell user={user}>{children}</AppShell>;
}
