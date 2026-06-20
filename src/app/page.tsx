import { redirect } from "next/navigation";
import { getSession, isAuthenticated } from "@/lib/server/session";

// Entry point: send authenticated users to the invoice list (the default home
// screen), everyone else to login. Decided on the server from the session.
export default async function Home() {
  const session = await getSession();
  redirect(isAuthenticated(session) ? "/invoices" : "/login");
}
