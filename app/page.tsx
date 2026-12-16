"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("kirimi_balance");
    if (saved) setBalance(Number(saved));
  }, []);

  const updateBalance = (newBal: number) => {
    setBalance(newBal);
    localStorage.setItem("kirimi_balance", String(newBal));
  };

  const depositMpesa = async () => {
    if (!phone || !amount) { setMsg("Enter phone and amount"); return; }
    setLoading(true); setMsg("Sending STK push...");
    try {
      const res = await fetch("/api/mpesa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, amount: Number(amount) }),
      });
      const data = await res.json();
      if (data.ResponseCode === "0") {
        updateBalance(balance + Number(amount));
        setMsg("Check your phone! Enter M-PESA PIN to complete. Balance updated.");
      } else {
        setMsg(data.errorMessage || data.ResponseDescription || "STK failed. Try again.");
      }
    } catch {
      setMsg("Network error. Try again.");
    }
    setLoading(false);
  };

  return (
    <main style={{ maxWidth: 420, margin: "0 auto", padding: 20, fontFamily: "sans-serif" }}>
      <h1 style={{ textAlign: "center" }}>⚽ Kirimi Bet</h1>
      <p style={{ textAlign: "center" }}>Balance: <b>KES {balance}</b></p>
      <div style={{ background: "#f5f5f5", padding: 16, borderRadius: 12 }}>
        <label>M-PESA Phone</label>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0712345678" style={{ width: "100%", padding: 12, margin: "8px 0", borderRadius: 8, border: "1px solid #ccc" }} />
        <label>Amount (KES)</label>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="100" type="number" style={{ width: "100%", padding: 12, margin: "8px 0", borderRadius: 8, border: "1px solid #ccc" }} />
        <button onClick={depositMpesa} disabled={loading} style={{ width: "100%", padding: 14, background: "#16a34a", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>
          {loading ? "Sending..." : "Deposit via M-PESA"}
        </button>
        {msg && <p style={{ marginTop: 12, textAlign: "center" }}>{msg}</p>}
      </div>
      <p style={{ textAlign: "center", fontSize: 12, color: "#666", marginTop: 16 }}>Sandbox Mode - Test with Safaricom test numbers</p>
    </main>
  );
}
