import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { phone, amount } = await req.json();
  const key = process.env.MPESA_CONSUMER_KEY!;
  const secret = process.env.MPESA_CONSUMER_SECRET!;
  const shortcode = process.env.MPESA_SHORTCODE!;
  const passkey = process.env.MPESA_PASSKEY!;

  const auth = Buffer.from(`${key}:${secret}`).toString("base64");
  const tokenRes = await fetch("https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials", {
    headers: { Authorization: `Basic ${auth}` },
  });
  const { access_token } = await tokenRes.json();

  const d = new Date();
  const timestamp = "" + d.getFullYear() + String(d.getMonth()+1).padStart(2,"0") + String(d.getDate()).padStart(2,"0") + String(d.getHours()).padStart(2,"0") + String(d.getMinutes()).padStart(2,"0") + String(d.getSeconds()).padStart(2,"0");
  const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");
  const cleanPhone = phone.replace(/^0/, "254");

  const res = await fetch("https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest", {
    method: "POST",
    headers: { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: amount,
      PartyA: cleanPhone,
      PartyB: shortcode,
      PhoneNumber: cleanPhone,
      CallBackURL: "https://kirimi-bet.vercel.app/api/mpesa",
      AccountReference: "KirimiBet",
      TransactionDesc: "Deposit Kirimi Bet",
    }),
  });
  const data = await res.json();
  return NextResponse.json(data);
}
