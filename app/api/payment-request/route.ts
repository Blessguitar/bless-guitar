import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { userEmail, planName, amount, paymentCode } = await req.json();

    if (!userEmail || !planName || !paymentCode) {
      return NextResponse.json(
        { error: "Мэдээлэл дутуу байна." },
        { status: 400 }
      );
    }

    const resendKey = process.env.RESEND_API_KEY;
    const adminEmail =
      process.env.ADMIN_NOTIFY_EMAIL || process.env.NEXT_PUBLIC_ADMIN_EMAIL;

    if (!resendKey || !adminEmail) {
      return NextResponse.json({ ok: true, skippedEmail: true });
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Bless Guitar <onboarding@resend.dev>",
        to: [adminEmail],
        subject: `Шинэ төлбөрийн хүсэлт: ${userEmail} (${planName})`,
        html: `
          <h2>Bless Гитар — Шинэ төлбөрийн хүсэлт</h2>
          <p><strong>Gmail:</strong> ${userEmail}</p>
          <p><strong>Багц:</strong> ${planName}</p>
          <p><strong>Дүн:</strong> ${Number(amount || 0).toLocaleString()}₮</p>
          <p><strong>Утга:</strong> <code>${paymentCode}</code></p>
        `,
      }),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Имэйл илгээхэд алдаа гарлаа" },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}