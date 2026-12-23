import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./SignOutButton";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  await connection();

  const supabase = await createClient();

  // 1. Is someone logged in?
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    redirect("/admin/login");
  }

  // 2. Is that person in the admins table?
  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!adminRow) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-bone">
      <nav className="border-b-4 border-ink bg-ink text-bone">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
          <Link
            href="/admin"
            className="bg-lime px-2 font-display text-xl uppercase text-ink"
          >
            Thrift Drop admin
          </Link>
          <Link href="/admin/items" className="text-sm font-bold hover:text-lime">
            Items
          </Link>
          <Link href="/admin/orders" className="text-sm font-bold hover:text-lime">
            Orders
          </Link>
          <Link href="/" className="text-sm font-bold hover:text-lime">
            View shop
          </Link>
          <div className="ml-auto">
            <SignOutButton />
          </div>
        </div>
      </nav>
      {children}
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<p className="p-6">Checking access...</p>}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}