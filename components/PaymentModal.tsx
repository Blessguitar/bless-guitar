"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

interface PaymentModalProps {
  plan: {
    name: string;
    price: string;
    oldPrice: string;
    period: string;
  };
  onClose: () => void;
}

const BANK_INFO = {
  bank: "Хаан банк",
  iban: "490005005064373392",
  holder: "Erdenechuluun Anudari",
};

export function PaymentModal({ plan, onClose }: PaymentModalProps) {
  const supabase = createClient();
  const [userEmail, setUserEmail] = useState("");
  const [manualEmail, setManualEmail] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [qrMissing, setQrMissing] = useState(false);
  const [copiedKey, setCopiedKey] = useState<"iban" | "memo" | null>(null);
  const [confirmedNote, setConfirmedNote] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserId(data.user.id);
        const email = data.user.email ?? "";
        setUserEmail(email);
        setManualEmail(email);
      }
    });
  }, [supabase]);

  const effectiveEmail = (userEmail || manualEmail).trim();
  const numericAmount = parseInt(plan.price.replace(/[^0-9]/g, ""), 10) || 49900;

  const transferMemo = effectiveEmail
    ? `${effectiveEmail} (${plan.period})`
    : "Бүртгэлтэй Gmail хаяг";

  const handleCopy = async (key: "iban" | "memo", value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setError("Хуулахад алдаа гарлаа, гараар хуулж авна уу.");
    }
  };

  const handleConfirmPayment = async () => {
    if (!userId) {
      setError("Эхлээд нэвтэрч орно уу (бүртгэлтэй Gmail хаяг шаардлагатай).");
      return;
    }
    if (!effectiveEmail) {
      setError("Гүйлгээний утга дээр бичих Gmail хаяг олдсонгүй.");
      return;
    }
    if (!confirmedNote) {
      setError("Гүйлгээний утга дээр бүртгэлтэй Gmail-ээ бичсэнээ баталгаажуулна уу.");
      return;
    }

    setLoading(true);
    setError(null);

    const memoCode = `GMAIL-${Date.now().toString().slice(-6)}`;
    const fullMemo = `${effectiveEmail} | ${memoCode}`;

    const { error: dbError } = await supabase.from("payment_requests").insert({
      user_id: userId,
      user_email: effectiveEmail,
      plan_name: plan.period,
      amount: numericAmount,
      payment_code: fullMemo,
      status: "pending",
    });

    if (dbError) {
      setLoading(false);
      setError("Хүсэлт илгээхэд алдаа гарлаа: " + dbError.message);
      return;
    }

    // Gmail рүү мэдэгдэл явуулах API (тохируулаагүй бол зөвхөн алгасна)
    await fetch("/api/payment-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userEmail: effectiveEmail,
        planName: plan.period,
        amount: numericAmount,
        paymentCode: fullMemo,
      }),
    }).catch(() => null);

    setLoading(false);
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#181818] border border-white/15 rounded-2xl max-w-md w-full p-6 relative shadow-2xl max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-white text-xl cursor-pointer"
          aria-label="Хаах"
        >
          ✕
        </button>

        {submitted ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-2xl mx-auto">
              ✓
            </div>
            <h3 className="text-xl font-bold text-white">Хүсэлт бүртгэгдлээ</h3>
            <p className="text-sm text-stone-300 leading-relaxed">
              <span className="text-amber-400 font-bold">{effectiveEmail}</span> хаягаар ирсэн{" "}
              <span className="font-bold text-white">{plan.price}</span> шилжүүлгийг шалгаад
              эрхийг тань нээж өгнө.
            </p>
            <button
              onClick={onClose}
              className="mt-2 w-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold py-3 rounded-xl transition cursor-pointer"
            >
              Хаах
            </button>
          </div>
        ) : (
          <div>
            <span className="text-amber-400 text-xs font-bold uppercase tracking-wider">
              Төлбөр төлөх
            </span>
            <h3 className="text-xl font-bold text-white mt-1">{plan.name}</h3>

            {/* Тод, цэгцтэй Gmail сануулга */}
            <div className="mt-3 rounded-xl border border-amber-400/40 bg-gradient-to-r from-amber-500/15 via-amber-400/10 to-transparent px-3.5 py-3 text-xs text-stone-200 leading-relaxed">
              <div className="flex items-center gap-2 font-extrabold text-amber-300 uppercase tracking-wide text-[11px]">
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400" />
                Заавал анхаарах санамж
              </div>
              <p className="mt-1 text-stone-200">
                Шилжүүлгийн <strong className="text-white underline decoration-amber-400/80">гүйлгээний утга</strong> дээр{" "}
                <strong className="text-amber-300">{effectiveEmail || "вэбд бүртгэлтэй Gmail хаягаа"}</strong>{" "}
                заавал бичнэ үү.
              </p>
            </div>

            <div className="mt-4 bg-[#111111] border border-white/10 rounded-xl p-4 flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-white">QR-аар төлөх</span>
                <span className="text-[11px] text-stone-400">Камераар уншуулна</span>
              </div>

              <div className="w-44 h-44 bg-white rounded-xl p-2 flex items-center justify-center">
                {qrMissing ? (
                  <div className="text-center text-stone-700 text-xs px-2">
                    QR зураг маргааш нэмэгдэнэ
                    <div className="font-mono text-[10px] mt-1">public/payment-qr.png</div>
                  </div>
                ) : (
                  <img
                    src="/payment-qr.png"
                    alt="QR-аар төлөх код"
                    onError={() => setQrMissing(true)}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              <div className="w-full mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-stone-300">
                  <span>Дүн:</span>
                  <span className="font-extrabold text-amber-400">{plan.price}</span>
                </div>

                {/* Дансаар шилжүүлэх мэдээлэл */}
                <div className="bg-[#181818] border border-white/10 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="uppercase tracking-wider text-stone-400 font-bold">
                      Дансаар шилжүүлэх бол
                    </span>
                    <span className="font-bold text-amber-300">{BANK_INFO.bank}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 bg-[#111111] border border-white/10 rounded-lg px-3 py-2">
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wider text-stone-500">
                        IBAN данс
                      </div>
                      <div className="font-mono text-xs font-bold text-white truncate">
                        {BANK_INFO.iban}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy("iban", BANK_INFO.iban)}
                      className="text-xs font-bold bg-amber-500 text-stone-950 px-2.5 py-1 rounded-md hover:bg-amber-400 cursor-pointer shrink-0"
                    >
                      {copiedKey === "iban" ? "Хуулагдлаа ✓" : "Хуулах"}
                    </button>
                  </div>

                  <div className="bg-[#111111] border border-white/10 rounded-lg px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-stone-500">
                      Хүлээн авагч
                    </div>
                    <div className="text-xs font-semibold text-stone-100 truncate">
                      {BANK_INFO.holder}
                    </div>
                  </div>
                </div>

                {!userEmail && (
                  <div className="pt-1">
                    <label className="block text-xs text-stone-400 mb-1">
                      Бүртгэлтэй Gmail хаяг
                    </label>
                    <input
                      type="email"
                      value={manualEmail}
                      onChange={(e) => setManualEmail(e.target.value)}
                      placeholder="name@gmail.com"
                      className="w-full bg-[#181818] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </div>
                )}

                <div className="bg-amber-500/10 border border-amber-400/30 rounded-lg p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-wider text-amber-200 font-bold">
                      Гүйлгээний утга (хуулж авна уу)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!effectiveEmail) return;
                        handleCopy("memo", transferMemo);
                      }}
                      className="text-xs font-bold bg-amber-500 text-stone-950 px-2.5 py-1 rounded-md hover:bg-amber-400 cursor-pointer shrink-0"
                    >
                      {copiedKey === "memo" ? "Хуулагдлаа ✓" : "Хуулах"}
                    </button>
                  </div>
                  <div className="mt-1.5 font-mono text-xs sm:text-sm font-bold text-amber-300 break-all">
                    {transferMemo}
                  </div>
                </div>
              </div>
            </div>

            <label className="mt-4 flex items-start gap-2.5 text-xs text-stone-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={confirmedNote}
                onChange={(e) => setConfirmedNote(e.target.checked)}
                className="mt-0.5 accent-amber-500 w-4 h-4 shrink-0"
              />
              <span>
                Гүйлгээний утга дээр{" "}
                <strong className="text-white">{effectiveEmail || "Gmail хаягаа"}</strong> бичиж шилжүүлсэн.
              </span>
            </label>

            {error && (
              <div className="mt-3 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-2.5">
                {error}
              </div>
            )}

            <button
              onClick={handleConfirmPayment}
              disabled={loading}
              className="mt-4 w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-extrabold py-3.5 rounded-xl transition cursor-pointer"
            >
              {loading ? "Илгээж байна..." : "Төлбөр төлсөн, хүсэлт илгээх"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}