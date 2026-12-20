import Link from "next/link";
import SignOutButton from "./SignOutButton";

export default function AdminHomePage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-bold">Admin dashboard</h1>
      <p className="mt-2 text-gray-400">You are logged in as an admin.</p>
      <Link href="/admin/items" className="mt-6 inline-block underline">
        Manage items
      </Link>
      <div className="mt-6">
        <SignOutButton />
      </div>
    </main>
  );
}