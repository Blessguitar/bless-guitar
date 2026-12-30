"use client";

import { useState } from "react";

interface Message {
  id: string;
  role: "bot" | "user";
  text: string;
}

const QUICK_QUESTIONS = [
  "Үнэ ба хямдрал",
  "Төлбөр & IBAN",
  "1-р хичээл үнэгүй юу?",
  "Эрх хэзээ нээгдэх вэ?",
];

function getReply(input: string): string {
  const q = input.toLowerCase();

  if (q.includes("үнэ") || q.includes("хямд") || q.includes("багц") || q.includes("сар") || q.includes("жил")) {
    return "3 сарын эрх 49,900₮ (хуучин 79,900₮), 1 жилийн эрх 149,900₮ (хуучин 199,900₮). Доорх «Багц & Хямдрал» хэсгээс сонгоод QR эсвэл дансаар төлнө.";
  }
  if (q.includes("qr") || q.includes("iban") || q.includes("данс") || q.includes("шилжүүл") || q.includes("төлбөр")) {
    return "Төлбөрийн модал дээр QR уншуулах эсвэл Хаан банкны IBAN 490005005064373392 (Erdenechuluun Anudari) руу шилжүүлнэ. Гүйлгээний утга дээр заавал бүртгэлтэй Gmail хаягаа бичээрэй.";
  }
  if (q.includes("үнэгүй") || q.includes("1-р") || q.includes("эхний") || q.includes("анхан")) {
    return "Тийм, анхан шатны 1-р хичээл (Аккордын суурь) үнэгүй нээлттэй. 2–10-р хичээл гишүүнчлэлийн эрхтэй нээгдэнэ.";
  }
  if (q.includes("нээгд") || q.includes("хүлээ") || q.includes("админ") || q.includes("баталгаа")) {
    return "Төлбөр шилжүүлээд «Төлбөр төлсөн, хүсэлт илгээх» дарсны дараа админ гүйлгээг шалгаж баталгаажуулснаар 2–10-р хичээлийн эрх идэвхжинэ.";
  }
  if (q.includes("гитар") || q.includes("зөвлөмж")) {
    return "«Видео зөвлөмж» хэсгээс гитар сонгох, хямд авах болон арчлах видео гарын авлагуудыг үзэж болно.";
  }

  return "Би үнэ, QR/IBAN төлбөр, 1-р үнэгүй хичээл болон эрх нээгдэх талаар тусалж чадна. Дээрх бэлэн товчоос сонгох эсвэл товч асуугаарай.";
}

export function SupportChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "bot",
      text: "Сайн байна уу! Bless Гитар Сургалтын Төвийн туслах байна. Юу асуух вэ?",
    },
  ]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    const botMsg: Message = {
      id: `b-${Date.now() + 1}`,
      role: "bot",
      text: getReply(trimmed),
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open ? (
        <div className="w-80 sm:w-96 bg-[#171717] border border-white/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
          <div className="px-4 py-3 bg-[#1f1f1f] border-b border-white/10 flex items-center justify-between">
            <div>
              <div className="text-sm font-extrabold text-white">Bless Туслах</div>
              <div className="text-[11px] text-emerald-400">Үнэгүй автомат зөвлөх</div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-stone-400 hover:text-white text-lg leading-none px-1.5 cursor-pointer"
              aria-label="Чат хаах"
            >
              ✕
            </button>
          </div>

          <div className="p-3 space-y-2.5 overflow-y-auto flex-1 text-xs sm:text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl px-3 py-2 leading-relaxed ${
                  m.role === "user"
                    ? "bg-amber-500 text-stone-950 font-semibold ml-8"
                    : "bg-[#222222] text-stone-100 border border-white/10 mr-6"
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="px-3 pb-2 flex flex-wrap gap-1.5">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="text-[11px] bg-white/5 hover:bg-amber-500/20 text-stone-200 hover:text-amber-300 border border-white/10 rounded-full px-2.5 py-1 transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 pt-2 border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Асуултаа бичнэ үү..."
              className="flex-1 bg-[#111111] border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              Илгээх
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold text-xs sm:text-sm px-4 py-3 rounded-full shadow-xl shadow-amber-500/20 flex items-center gap-2 transition cursor-pointer"
        >
          <span>💬</span>
          <span>Туслах чат</span>
        </button>
      )}
    </div>
  );
}