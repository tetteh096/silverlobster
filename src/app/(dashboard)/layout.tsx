import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import DashboardChrome from "./DashboardChrome";

/**
 * Dashboard layout – protected; unauthenticated users are redirected to sign-in.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/signin?callbackUrl=/dashboard");
  }
  return <DashboardChrome>{children}</DashboardChrome>;
}
