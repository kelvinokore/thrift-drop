"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogoMark } from "@/components/Logo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();

    // If we are still here after a while, this account is not an admin
    setTimeout(() => {
      setLoading(false);
      setError("Still here? This account may not be an admin.");
    }, 8000);
  }

  const input = "w-full border-2 border-ink bg-white p-3";

  return (
    <main className="flex min-h-screen items-center justify-center bg-bone p-4">
      <div className="w-full max-w-sm border-4 border-ink bg-white p-6 shadow-hard">
        <div className="flex items-center gap-2">
          <LogoMark size={36} />
          <h1 className="font-display text-2xl uppercase">Admin login</h1>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={input}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={input}
          />
          {error && (
            <p className="border-2 border-ink bg-[#FF4FA3] p-2 text-sm font-bold">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full border-2 border-ink bg-ink p-3 font-bold uppercase text-lime shadow-hard-sm disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}