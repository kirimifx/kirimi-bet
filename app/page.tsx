"use client";
import { useState, useEffect } from "react";

const MATCHES = [
  { id: 1, home: "Gor Mahia", away: "AFC Leopards", oddsHome: 2.1, oddsDraw: 3.0, oddsAway: 3.4 },
  { id: 2, home: "Arsenal", away: "Chelsea", oddsHome: 2.4, oddsDraw: 3.2, oddsAway: 2.8 },
  { id: 3, home: "Man City", away: "Liverpool", oddsHome: 2.0, oddsDraw: 3.5, oddsAway: 3.6 },
];

export default function Home() {
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [stake, setStake] = useState("10");
  const [selected, setSelected] = useState<string>("");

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
        setMsg("Check your phone! Enter M-PESA PIN. Balance updated.");
      } else {
        setMsg(data.errorMessage || data.ResponseDescription || "STK failed. Try again.");
      }
    } catch { setMsg("Network error. Try again."); }
    setLoading(false);
  };

  const placeBet = () => {
    if (!selected) { setMsg("Select a team first"); return; }
    const s = Number(stake);
    if (!s || s > balance) { setMsg("Invalid stake or low balance"); return; }
    updateBalance(balance - s);
    setMsg(`Bet placed! ${selected} - Stake KES ${s}. Good luck!`);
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

      <h2 style={{ marginTop: 24 }}>🔥 Today Matches</h2>
      {MATCHES.map((m) => (
        <div key={m.id} style={{ background: "white", border: "1px solid #eee", padding: 12, borderRadius: 12, marginBottom: 10 }}>
          <p style={{ fontWeight: "bold" }}>{m.home} vs {m.away}</p>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setSelected(`${m.home} Win @${m.oddsHome}`)} style={{ flex: 1, padding: 10, borderRadius: 8, border: selected.includes(m.home) ? "2px solid #16a34a" : "1px solid #ccc", background: selected.includes(m.home) ? "#dcfce7" : "white" }}>Home {m.oddsHome}</button>
            <button onClick={() => setSelected(`Draw ${m.home} vs ${m.away} @${m.oddsDraw}`)} style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid #ccc", background: "white" }}>Draw {m.oddsDraw}</button>
            <button onClick={() => setSelected(`${m.away} Win @${m.oddsAway}`)} style={{ flex: 1, padding: 10, borderRadius: 8, border: selected.includes(m.away) ? "2px solid #16a34a" : "1px solid #ccc", background: selected.includes(m.away) ? "#dcfce7" : "white" }}>Away {m.oddsAway}</button>
          </div>
        </div>
      ))}

      <div style={{ background: "#f5f5f5", padding: 16, borderRadius: 12 }}>
        <p>Selected: <b>{selected || "None"}</b></p>
        <label>Stake (KES)</label>
        <input value={stake} onChange={(e) => setStake(e.target.value)} type="number" style={{ width: "100%", padding: 12, margin: "8px 0", borderRadius: 8, border: "1px solid #ccc" }} />
        <button onClick={placeBet} style={{ width: "100%", padding: 14, background: "#111", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>Place Bet</button>
      </div>
      <p style={{ textAlign: "center", fontSize: 12, color: "#666", marginTop: 16 }}>Sandbox Mode</p>
    </main>
  );
}
