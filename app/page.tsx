"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [balance, setBalance] = useState(1000);
  const [tab, setTab] = useState("slots");
  const [msg, setMsg] = useState("Welcome to Kirimi Bet — Good Luck! 🍀");
  const [bet, setBet] = useState(100);
  const [showMpesa, setShowMpesa] = useState(false);
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");

  // SLOTS
  const [slots, setSlots] = useState(["🍒", "🍋", "🍇"]);
  const [spinning, setSpinning] = useState(false);
  const syms = ["🍒", "🍋", "🍇", "🍊", "⭐", "💎", "7️⃣"];

  const spinSlots = () => {
    if (spinning || bet > balance) { setMsg("Not enough balance! Deposit via M-Pesa 👇"); return; }
    setSpinning(true); setBalance((b) => b - bet); setMsg("Spinning...");
    let i = 0;
    const id = setInterval(() => {
      setSlots([syms[Math.floor(Math.random() * syms.length)], syms[Math.floor(Math.random() * syms.length)], syms[Math.floor(Math.random() * syms.length)]]);
      i++;
      if (i > 12) {
        clearInterval(id); setSpinning(false);
        const f = [syms[Math.floor(Math.random() * syms.length)], syms[Math.floor(Math.random() * syms.length)], syms[Math.floor(Math.random() * syms.length)]];
        setSlots(f);
        if (f[0] === f[1] && f[1] === f[2]) { const w = bet * 10; setBalance((b) => b + w); setMsg("🎉 JACKPOT! +" + w); }
        else if (f[0] === f[1] || f[1] === f[2] || f[0] === f[2]) { const w = bet * 2; setBalance((b) => b + w); setMsg("Nice! +" + w); }
        else setMsg("No win. Try again!");
      }
    }, 90);
  };

  // AVIATOR
  const [multi, setMulti] = useState(1.0);
  const [flying, setFlying] = useState(false);
  const [cashed, setCashed] = useState(false);
  const [aviBet, setAviBet] = useState(0);

  const startAviator = () => {
    if (flying || bet > balance) { setMsg("Not enough balance!"); return; }
    setBalance((b) => b - bet); setAviBet(bet); setFlying(true); setCashed(false); setMulti(1.0); setMsg("Plane flying... Cash out before it crashes!");
  };
  useEffect(() => {
    if (!flying) return;
    const crashAt = 1.2 + Math.random() * 4;
    const id = setInterval(() => {
      setMulti((m) => {
        const nm = +(m + 0.05).toFixed(2);
        if (nm >= crashAt) {
          clearInterval(id); setFlying(false);
          if (!cashed) setMsg("💥 CRASHED at " + nm + "x! You lost " + aviBet);
          return nm;
        }
        return nm;
      });
    }, 100);
    return () => clearInterval(id);
  }, [flying]);
  const cashOut = () => {
    if (!flying) return;
    const win = Math.floor(aviBet * multi);
    setBalance((b) => b + win); setCashed(true); setFlying(false); setMsg("✅ Cashed out at " + multi + "x! +" + win);
  };

  // DICE
  const [dice, setDice] = useState(6);
  const [guess, setGuess] = useState("over");
  const rollDice = () => {
    if (bet > balance) { setMsg("Not enough balance!"); return; }
    setBalance((b) => b - bet);
    const d = Math.floor(Math.random() * 6) + 1; setDice(d);
    const win = (guess === "over" && d > 3) || (guess === "under" && d <= 3);
    if (win) { const w = bet * 2; setBalance((b) => b + w); setMsg("🎲 Rolled " + d + " — YOU WIN +" + w); }
    else setMsg("🎲 Rolled " + d + " — You lost");
  };

  const depositMpesa = () => {
    if (!phone || !amount) { setMsg("Enter phone + amount"); return; }
    setMsg("📱 STK Push sent to " + phone + " for KES " + amount + " — Check your phone & enter PIN...");
    setTimeout(() => { setBalance((b) => b + parseInt(amount)); setMsg("✅ Deposit received! +" + amount); setShowMpesa(false); }, 3000);
  };

  const btn = (active: boolean): any => ({ padding: "10px 14px", borderRadius: 12, border: "none", fontWeight: "bold", cursor: "pointer", background: active ? "#22c55e" : "#1e293b", color: "white", flex: 1 });

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(180deg,#020617,#0f172a)", color: "white", fontFamily: "sans-serif", padding: 16, maxWidth: 480, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 26, margin: 0 }}>🎰 <span style={{ color: "#22c55e" }}>KIRIMI</span> <span style={{ color: "#eab308" }}>BET</span></h1>
        <button onClick={() => setShowMpesa(true)} style={{ background: "#22c55e", border: "none", padding: "10px 16px", borderRadius: 12, fontWeight: "bold", color: "white" }}>+ DEPOSIT</button>
      </div>
      <div style={{ background: "#1e293b", borderRadius: 16, padding: 16, marginTop: 14, textAlign: "center" }}>
        <div style={{ color: "#94a3b8", fontSize: 13 }}>BALANCE</div>
        <div style={{ fontSize: 32, fontWeight: "bold", color: "#eab308" }}>{balance} Coins</div>
        <div style={{ fontSize: 13, marginTop: 4 }}>{msg}</div>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <button onClick={() => setTab("slots")} style={btn(tab === "slots")}>🎰 Slots</button>
        <button onClick={() => setTab("aviator")} style={btn(tab === "aviator")}>✈️ Aviator</button>
        <button onClick={() => setTab("dice")} style={btn(tab === "dice")}>🎲 Dice</button>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        {[50, 100, 200, 500].map((v) => (
          <button key={v} onClick={() => setBet(v)} style={{ flex: 1, padding: 10, borderRadius: 10, border: "none", background: bet === v ? "#eab308" : "#334155", color: bet === v ? "black" : "white", fontWeight: "bold" }}>{v}</button>
        ))}
      </div>

      {tab === "slots" && (
        <div style={{ background: "white", color: "black", borderRadius: 20, padding: 20, marginTop: 16, textAlign: "center" }}>
          <div style={{ fontSize: 64 }}>{slots[0]} {slots[1]} {slots[2]}</div>
          <button onClick={spinSlots} style={{ marginTop: 14, width: "100%", padding: 16, borderRadius: 14, background: "#22c55e", border: "none", fontSize: 18, fontWeight: "bold", color: "white" }}>{spinning ? "Spinning..." : "SPIN — " + bet}</button>
          <div style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>3 same = x10 • 2 same = x2</div>
        </div>
      )}

      {tab === "aviator" && (
        <div style={{ background: "#0f172a", border: "2px solid #eab308", borderRadius: 20, padding: 20, marginTop: 16, textAlign: "center" }}>
          <div style={{ fontSize: 48 }}>{flying ? "✈️" : "🛬"}</div>
          <div style={{ fontSize: 48, fontWeight: "bold", color: multi > 2 ? "#22c55e" : "#eab308" }}>{multi.toFixed(2)}x</div>
          {!flying ? <button onClick={startAviator} style={{ width: "100%", padding: 16, borderRadius: 14, background: "#e11d48", border: "none", fontSize: 18, fontWeight: "bold", color: "white" }}>FLY — {bet}</button>
          : <button onClick={cashOut} style={{ width: "100%", padding: 16, borderRadius: 14, background: "#22c55e", border: "none", fontSize: 18, fontWeight: "bold", color: "white" }}>CASH OUT — {Math.floor(aviBet * multi)}</button>}
          <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 8 }}>Cash out before crash!</div>
        </div>
      )}

      {tab === "dice" && (
        <div style={{ background: "white", color: "black", borderRadius: 20, padding: 20, marginTop: 16, textAlign: "center" }}>
          <div style={{ fontSize: 72 }}>🎲 {dice}</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setGuess("under")} style={{ flex: 1, padding: 12, borderRadius: 10, background: guess === "under" ? "#22c55e" : "#e2e8f0", border: "none", fontWeight: "bold" }}>1-3 UNDER</button>
            <button onClick={() => setGuess("over")} style={{ flex: 1, padding: 12, borderRadius: 10, background: guess === "over" ? "#22c55e" : "#e2e8f0", border: "none", fontWeight: "bold" }}>4-6 OVER</button>
          </div>
          <button onClick={rollDice} style={{ marginTop: 12, width: "100%", padding: 16, borderRadius: 14, background: "#2563eb", border: "none", fontSize: 18, fontWeight: "bold", color: "white" }}>ROLL — {bet}</button>
        </div>
      )}

      {showMpesa && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: "white", color: "black", borderRadius: 20, padding: 20, width: "100%", maxWidth: 360 }}>
            <h2 style={{ marginTop: 0 }}>💚 M-Pesa Deposit</h2>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone: 0712345678" style={{ width: "100%", padding: 12, borderRadius: 10, border: "1px solid #cbd5e1", marginBottom: 10, boxSizing: "border-box" }} />
            <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount KES" type="number" style={{ width: "100%", padding: 12, borderRadius: 10, border: "1px solid #cbd5e1", marginBottom: 10, boxSizing: "border-box" }} />
            <button onClick={depositMpesa} style={{ width: "100%", padding: 14, borderRadius: 12, background: "#22c55e", border: "none", fontWeight: "bold", color: "white" }}>SEND STK PUSH</button>
            <button onClick={() => setShowMpesa(false)} style={{ width: "100%", padding: 10, marginTop: 8, background: "none", border: "none", color: "#64748b" }}>Cancel</button>
            <p style={{ fontSize: 11, color: "#64748b" }}>Demo mode: adds balance after 3s. For real M-Pesa you need Safaricom Daraja API keys.</p>
          </div>
        </div>
      )}

      <p style={{ textAlign: "center", color: "#64748b", fontSize: 12, marginTop: 20 }}>Kirimi Bet • 18+ • Play Responsibly • Watamu, Kenya</p>
    </main>
  );
}
