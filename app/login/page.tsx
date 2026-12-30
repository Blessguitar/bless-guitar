"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setError(error.message);
      } else {
        router.push("/");
        router.refresh();
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setError(error.message);
      } else {
        setMessage(
          "Бүртгэл үүслээ! Имэйлээ шалгаж баталгаажуулна уу (эсвэл Confirm email унтраасан бол шууд нэвтэрнэ)."
        );
      }
    }

    setLoading(false);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0d0d0d] px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-amber-400/30 bg-[#141414] p-6 shadow-2xl">
        <h1 className="text-xl font-bold">Bless — Сурагчийн нэвтрэлт</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Бүртгүүлэх эсвэл нэвтрээд хичээлүүддээ орно уу.
        </p>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="mt-5 w-full rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-black hover:bg-amber-400 disabled:opacity-50"
        >
          Gmail-ээр нэвтрэх
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-neutral-500">
          <div className="h-px flex-1 bg-neutral-800" />
          <span>эсвэл имэйлээр</span>
          <div className="h-px flex-1 bg-neutral-800" />
        </div>

        <div className="mb-4 grid grid-cols-2 rounded-xl bg-neutral-900 p-1 text-sm">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
              setMessage(null);
            }}
            className={`rounded-lg py-1.5 font-medium ${
              mode === "login" ? "bg-neutral-800 text-white" : "text-neutral-400"
            }`}
          >
            Нэвтрэх
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
              setMessage(null);
            }}
            className={`rounded-lg py-1.5 font-medium ${
              mode === "signup" ? "bg-neutral-800 text-white" : "text-neutral-400"
            }`}
          >
            Бүртгүүлэх
          </button>
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Имэйл хаяг"
            className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-sm outline-none focus:border-amber-400"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Нууц үг (6+ тэмдэгт)"
            className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-sm outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl border border-neutral-700 bg-neutral-800 py-2.5 text-sm font-semibold hover:border-amber-400 disabled:opacity-50"
          >
            {loading
              ? "Түр хүлээнэ үү..."
              : mode === "login"
                ? "Нэвтрэх"
                : "Бүртгэл үүсгэх"}
          </button>
        </form>

        {error && (
          <p className="mt-3 rounded-lg bg-red-950/60 p-2.5 text-xs text-red-300">
            {error}
          </p>
        )}
        {message && (
          <p className="mt-3 rounded-lg bg-emerald-950/60 p-2.5 text-xs text-emerald-300">
            {message}
          </p>
        )}
      </div>
    </main>
  );
}