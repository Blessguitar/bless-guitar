"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";

interface PaymentRequest {
  id: string;
  user_id: string;
  user_email: string;
  plan_name: string;
  amount: number;
  payment_code: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

const ADMIN_EMAIL = (
  process.env.NEXT_PUBLIC_ADMIN_EMAIL || "zolhuu84@gmail.com"
).toLowerCase();

export default function AdminPaymentsPage() {
  const supabase = createClient();
  const [currentEmail, setCurrentEmail] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const isAdmin =
    !!currentEmail &&
    !!ADMIN_EMAIL &&
    currentEmail.toLowerCase() === ADMIN_EMAIL;

  const loadRequests = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("payment_requests")
      .select("*")
      .order("created_at", { ascending: false });

    setLoading(false);
    if (error) {
      setMessage("Уншихад алдаа: " + error.message);
      return;
    }
    setRequests((data as PaymentRequest[]) || []);
  }, [supabase]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const email = data.user?.email ?? null;
      setCurrentEmail(email);
      setAuthChecked(true);
      if (email && ADMIN_EMAIL && email.toLowerCase() === ADMIN_EMAIL) {
        loadRequests();
      }
    });
  }, [supabase, loadRequests]);

  const handleApprove = async (reqItem: PaymentRequest) => {
    setBusyId(reqItem.id);
    setMessage(null);

    const days = reqItem.plan_name.includes("жил") ? 365 : 90;
    const expiresAt = new Date(
      Date.now() + days * 24 * 60 * 60 * 1000
    ).toISOString();

    const { error: subError } = await supabase.from("subscriptions").upsert(
      {
        user_id: reqItem.user_id,
        user_email: reqItem.user_email,
        plan_name: reqItem.plan_name,
        expires_at: expiresAt,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (subError) {
      setBusyId(null);
      setMessage("Эрх нээхэд алдаа: " + subError.message);
      return;
    }

    const { error: payError } = await supabase
      .from("payment_requests")
      .update({ status: "approved" })
      .eq("id", reqItem.id);

    setBusyId(null);

    if (payError) {
      setMessage("Төлөв шинэчлэхэд алдаа: " + payError.message);
      return;
    }

    setMessage(`${reqItem.user_email}-ийн ${reqItem.plan_name} эрх нээгдлээ.`);
    await loadRequests();
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#111] text-stone-300 flex items-center justify-center">
        Шалгаж байна...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#111] text-stone-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#181818] border border-white/10 rounded-2xl p-6 text-center space-y-3">
          <h1 className="text-xl font-bold text-white">Хандах эрхгүй</h1>
          <p className="text-sm text-stone-400">
            Энэ хуудас зөвхөн админы Gmail-ээр нэвтэрсэн үед нээгдэнэ.
          </p>
          <p className="text-xs text-stone-500">
            Одоогийн эрх: {currentEmail || "Нэвтрээгүй"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111] text-stone-100 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Төлбөр баталгаажуулах</h1>
            <p className="text-xs text-stone-400 mt-1">Админ: {currentEmail}</p>
          </div>
          <button
            onClick={loadRequests}
            className="bg-[#222] hover:bg-[#2c2c2c] border border-white/10 px-4 py-2 rounded-xl text-sm cursor-pointer"
          >
            Шинэчлэх
          </button>
        </div>

        {message && (
          <div className="bg-amber-500/15 border border-amber-400/40 text-amber-200 text-sm rounded-xl p-3">
            {message}
          </div>
        )}

        {loading ? (
          <div className="text-stone-400 text-sm">Ачааллаж байна...</div>
        ) : requests.length === 0 ? (
          <div className="bg-[#181818] border border-white/10 rounded-xl p-6 text-stone-400 text-sm">
            Одоогоор төлбөрийн хүсэлт алга.
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((item) => (
              <div
                key={item.id}
                className="bg-[#181818] border border-white/10 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 text-sm">
                  <div className="font-bold text-white">{item.user_email}</div>
                  <div className="text-stone-400 text-xs">
                    Багц: <span className="text-amber-400">{item.plan_name}</span> • Дүн:{" "}
                    {item.amount.toLocaleString()}₮ • Утга:{" "}
                    <span className="font-mono text-stone-200">{item.payment_code}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                      item.status === "approved"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {item.status}
                  </span>

                  {item.status === "pending" && (
                    <button
                      disabled={busyId === item.id}
                      onClick={() => handleApprove(item)}
                      className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-stone-950 font-bold text-xs px-4 py-2 rounded-lg cursor-pointer"
                    >
                      {busyId === item.id ? "Нээж байна..." : "Зөвшөөрөх"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}