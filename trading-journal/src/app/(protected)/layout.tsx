import { NavBar } from "@/components/layout/nav-bar";
import { redirect } from "next/navigation";
import { createClient } from "@/app/utils/supabase/server";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <>
      <NavBar />
      <main className="flex-1">{children}</main>
    </>
  );
}
