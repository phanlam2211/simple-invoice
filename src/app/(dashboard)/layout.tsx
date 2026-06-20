import { redirect } from "next/navigation";
import { getSession, isAuthenticated } from "@/lib/server/session";
import { AppShell } from "@/components/AppShell";

// Server-side auth guard for every page in this group. The check runs on the
// server using the httpOnly session cookie — an unauthenticated user is
// redirected before any protected page is rendered.
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!isAuthenticated(session)) {
    redirect("/login");
  }
  return <AppShell user={session.user ?? null}>{children}</AppShell>;
}
