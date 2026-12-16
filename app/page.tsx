"use client";
import { useState } from "react";

export default function Home() {
  const [balance, setBalance] = useState(1000);
  const [bet, setBet] = useState(100);
  const [slots, setSlots] = useState(["🍒", "🍋", "🍇"]);
  const [spinning, setSpinning] = useState(false);
  const [msg, setMsg] = useState("Welcome to Kirimi Bet!");

  const syms = ["🍒", "🍋", "🍇", "🍊", "⭐", "💎"];

  const spin = () => {
    if (spinning) return;
    if (bet > balance) {
      setMsg("Not enough balance!");
      return;
    }
    setSpinning(true);
    setBalance((b) => b - bet);
    setMsg("Spinning...");
    let i = 0;
    const id = setInterval(() => {
      setSlots([
        syms[Math.floor(Math.random() * syms.length)],
        syms[Math.floor(Math.random() * syms.length)],
        syms[Math.floor(Math.random() * syms.length)],
      ]);
      i++;
      if (i > 12) {
        clearInterval(id);
        const final = [
          syms[Math.floor(Math.random() * syms.length)],
          syms[Math.floor(Math.random() * syms.length)],
          syms[Math.floor(Math.random() * syms.length)],
        ];
        setSlots(final);
        setSpinning(false);
        if (final[0] === final[1] && final[1] === final[2]) {
          const win = bet * 5;
          setBalance((b) => b + win);
          setMsg("JACKPOT! You won " + win + "!");
        } else if (final[0] === final[1] || final[1] === final[2] || final[0] === final[2]) {
          const win = bet * 2;
          setBalance((b) => b + win);
          setMsg("Nice! You won " + win + "!");
        } else {
          setMsg("Try again!");
        }
      }
    }, 100);
  };

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", textAlign: "center", padding: 20, fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: 32 }}>🎰 KIRIMI BET</h1>
      <p>Balance: <b>{balance}</b> coins</p>
      <p>{msg}</p>
      <div style={{ fontSize: 60, background: "white", color: "black", borderRadius: 16, padding: 20, maxWidth: 320, margin: "20px auto" }}>
        {slots[0]} {slots[1]} {slots[2]}
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
        {[50, 100, 200].map((v) => (
          <button key={v} onClick={() => setBet(v)} style={{ padding: "10px 16px", borderRadius: 10, background: bet === v ? "#22c55e" : "#334155", color: "white", border: "none" }}>
            {v}
          </button>
        ))}
      </div>
      <button onClick={spin} style={{ marginTop: 20, padding: "14px 30px", fontSize: 18, borderRadius: 12, background: "#eab308", border: "none", fontWeight: "bold" }}>
        {spinning ? "Spinning..." : "SPIN - " + bet}
      </button>
    </main>
  );
}
