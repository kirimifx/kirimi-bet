"use client";
import { useState, useEffect, useRef } from "react";

export default function Home() {
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [tab, setTab] = useState<"aviator" | "spin">("aviator");

  // Aviator
  const [multiplier, setMultiplier] = useState(1.0);
  const [flying, setFlying] = useState(false);
  const [bet, setBet] = useState("10");
  const [crashAt, setCrashAt] = useState(0);
  const timer = useRef<any>(null);

  // Spin
  const [spinning, setSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("kirimi_balance");
    if (saved) setBalance(Number(saved));
  }, []);

  const updateBalance = (n: number) => {
    setBalance(n);
    localStorage.setItem("kirimi_balance", String(n));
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
        setMsg("Check phone! Enter M-PESA PIN. Balance updated.");
      } else setMsg(data.errorMessage || "STK failed");
    } catch { setMsg("Network error"); }
    setLoading(false);
  };

  const startAviator = () => {
    const b = Number(bet);
    if (!b || b > balance) { setMsg("Invalid bet or low balance"); return; }
    updateBalance(balance - b);
    const crash = 1 + Math.random() * 8;
    setCrashAt(crash);
    setMultiplier(1.0);
    setFlying(true);
    setMsg(`Plane flying! Cash out before ${crash.toFixed(2)}x`);
    timer.current = setInterval(() => {
      setMultiplier((m) => {
        const next = m + 0.05;
        if (next >= crash) {
          clearInterval(timer.current);
          setFlying(false);
          setMsg(`💥 CRASHED at ${crash.toFixed(2)}x! You lost KES ${b}`);
          return crash;
        }
        return next;
      });
    }, 100);
  };

  const cashOut = () => {
    if (!flying) return;
    clearInterval(timer.current);
    setFlying(false);
    const win = Math.floor(Number(bet) * multiplier);
    updateBalance(balance + win);
    setMsg(`✅ Cashed out at ${multiplier.toFixed(2)}x! You won KES ${win}`);
  };

  const spinWheel = () => {
    const cost = 20;
    if (balance < cost) { setMsg("Need KES 20 to spin"); return; }
    updateBalance(balance - cost);
    setSpinning(true);
    setSpinResult("");
    setTimeout(() => {
      const prizes = [0, 10, 20, 50, 0, 100, 5, 200];
      const win = prizes[Math.floor(Math.random() * prizes.length)];
      setSpinning(false);
      setSpinResult(win === 0 ? "😢 No win, try again!" : `🎉 You won KES ${win}!`);
      if (win > 0) updateBalance(balance - cost + win);
      else setMsg("Spun! No win this time.");
    }, 2000);
  };

  return (
    <main style={{ maxWidth: 420, margin: "0 auto", padding: 20, fontFamily: "sans-serif", background: "#0f0f1a", minHeight: "100vh", color: "white" }}>
      <h1 style={{ textAlign: "center" }}>🎰 Kirimi Casino</h1>
      <p style={{ textAlign: "center", fontSize: 20 }}>Balance: <b style={{ color: "#22c55e" }}>KES {balance}</b></p>

      <div style={{ background: "#1e1e2e", padding: 16, borderRadius: 12 }}>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0712345678" style={{ width: "100%", padding: 12, margin: "6px 0", borderRadius: 8, border: "none" }} />
        <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" type="number" style={{ width: "100%", padding: 12, margin: "6px 0", borderRadius: 8, border: "none" }} />
        <button onClick={depositMpesa} disabled={loading} style={{ width: "100%", padding: 14, background: "#16a34a", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>{loading ? "Sending..." : "Deposit via M-PESA"}</button>
        {msg && <p style={{ textAlign: "center", marginTop: 10 }}>{msg}</p>}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button onClick={() => setTab("aviator")} style={{ flex: 1, padding: 12, borderRadius: 8, border: "none", background: tab === "aviator" ? "#e11d48" : "#333", color: "white", fontWeight: "bold" }}>✈️ AVIATOR</button>
        <button onClick={() => setTab("spin")} style={{ flex: 1, padding: 12, borderRadius: 8, border: "none", background: tab === "spin" ? "#eab308" : "#333", color: "white", fontWeight: "bold" }}>🎡 SPIN WHEEL</button>
      </div>

      {tab === "aviator" && (
        <div style={{ background: "#1e1e2e", padding: 20, borderRadius: 12, marginTop: 16, textAlign: "center" }}>
          <div style={{ fontSize: 60 }}>{flying ? "✈️" : "🛬"}</div>
          <div style={{ fontSize: 48, fontWeight: "bold", color: flying ? "#22c55e" : "white" }}>{multiplier.toFixed(2)}x</div>
          <p>{flying ? "Flying... Cash out now!" : "Place bet to fly"}</p>
          <input value={bet} onChange={(e) => setBet(e.target.value)} type="number" placeholder="Bet amount" style={{ width: "100%", padding: 12, borderRadius: 8, border: "none", marginBottom: 10 }} />
          {!flying ? (
            <button onClick={startAviator} style={{ width: "100%", padding: 14, background: "#e11d48", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>START FLY ✈️</button>
          ) : (
            <button onClick={cashOut} style={{ width: "100%", padding: 14, background: "#22c55e", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>CASH OUT @ {multiplier.toFixed(2)}x</button>
          )}
        </div>
      )}

      {tab === "spin" && (
        <div style={{ background: "#1e1e2e", padding: 20, borderRadius: 12, marginTop: 16, textAlign: "center" }}>
          <div style={{ fontSize: 80 }}>{spinning ? "🌀" : "🎡"}</div>
          <p>Spin costs KES 20 — Win up to KES 200!</p>
          <button onClick={spinWheel} disabled={spinning} style={{ width: "100%", padding: 14, background: "#eab308", color: "black", border: "none", borderRadius: 8, fontWeight: "bold" }}>{spinning ? "Spinning..." : "SPIN NOW 🎡"}</button>
          {spinResult && <p style={{ marginTop: 12, fontSize: 18, fontWeight: "bold" }}>{spinResult}</p>}
        </div>
      )}
    </main>
  );
}
