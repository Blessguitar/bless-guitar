"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

export function AuthNavButton() {
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.refresh();
  };

  if (loading) return null;

  if (!user) {
    return (
      <Link
        href="/login"
        className="rounded-xl border border-amber-400/50 px-3.5 py-2 text-sm font-medium text-amber-300 hover:bg-amber-500/10 whitespace-nowrap"
      >
        Нэвтрэх
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <span className="hidden max-w-[160px] truncate text-xs text-neutral-300 xl:inline">
        {user.email}
      </span>
      <button
        type="button"
        onClick={handleLogout}
        className="rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm font-medium text-white hover:border-amber-400 whitespace-nowrap"
      >
        Гарах
      </button>
    </div>
  );
}