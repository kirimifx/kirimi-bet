"use client";
import { useState, useEffect, useRef } from "react";

type Hist = { id: number; text: string; amount: number };
type Tab = "home" | "aviator" | "spin" | "wallet" | "history";

export default function Home() {
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState(0);
  const [house, setHouse] = useState(0);
  const [history, setHistory] = useState<Hist[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [tab, setTab] = useState<Tab>("home");
  const [multiplier, setMultiplier] = useState(1.0);
  const [flying, setFlying] = useState(false);
  const [bet, setBet] = useState("10");
  const [spinning, setSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState("");
  const [withdrawAmt, setWithdrawAmt] = useState("");
  const timer = useRef<any>(null);
  const balanceRef = useRef(0);
  const houseRef = useRef(0);
  const betRef = useRef(0);
  const multRef = useRef(1.0);

  useEffect(() => {
    const b = localStorage.getItem("kirimi_balance");
    const h = localStorage.getItem("kirimi_house");
    const hist = localStorage.getItem("kirimi_history");
    if (b) { setBalance(Number(b)); balanceRef.current = Number(b); }
    if (h) { setHouse(Number(h)); houseRef.current = Number(h); }
    if (hist) setHistory(JSON.parse(hist));
  }, []);

  const updateBalance = (n: number) => {
    const r = Math.round(n * 100) / 100;
    balanceRef.current = r; setBalance(r);
    localStorage.setItem("kirimi_balance", String(r));
  };
  const updateHouse = (n: number) => {
    const r = Math.round(n * 100) / 100;
    houseRef.current = r; setHouse(r);
    localStorage.setItem("kirimi_house", String(r));
  };
  const addHistory = (text: string, amount: number) => {
    const entry = { id: Date.now(), text, amount };
    const next = [entry, ...history].slice(0, 30);
    setHistory(next);
    localStorage.setItem("kirimi_history", JSON.stringify(next));
  };

  const depositMpesa = async () => {
    if (!phone || !amount) { setMsg("Enter phone and amount"); return; }
    setLoading(true); setMsg("Sending STK push...");
    try {
      const res = await fetch("/api/mpesa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, amount: Number(amount) }) });
      const data = await res.json();
      if (data.ResponseCode === "0") {
        updateBalance(balanceRef.current + Number(amount));
        addHistory("Deposit via M-PESA", Number(amount));
        setMsg("Check phone! Enter M-PESA PIN. Balance updated.");
      } else setMsg(data.errorMessage || "STK failed");
    } catch { setMsg("Network error"); }
    setLoading(false);
  };

  const startAviator = () => {
    const b = Number(bet);
    if (!b || b > balanceRef.current) { setMsg("Invalid bet or low balance"); return; }
    betRef.current = b;
    updateBalance(balanceRef.current - b);
    updateHouse(houseRef.current + b);
    const crash = 1 + Math.random() * 8;
    multRef.current = 1.0; setMultiplier(1.0); setFlying(true);
    setMsg("Plane flying! Cash out before crash");
    timer.current = setInterval(() => {
      const next = multRef.current + 0.05;
      multRef.current = next; setMultiplier(next);
      if (next >= crash) {
        clearInterval(timer.current); setFlying(false);
        addHistory(`Aviator CRASH @ ${crash.toFixed(2)}x - Lost`, -b);
        setMsg(`💥 CRASHED at ${crash.toFixed(2)}x! Lost KES ${b}`);
      }
    }, 100);
  };

  const cashOut = () => {
    if (!flying) return;
    clearInterval(timer.current); setFlying(false);
    const win = Math.round(betRef.current * multRef.current * 100) / 100;
    const profit = Math.round((win - betRef.current) * 100) / 100;
    updateBalance(balanceRef.current + win);
    updateHouse(houseRef.current - profit);
    addHistory(`Aviator Cash Out @ ${multRef.current.toFixed(2)}x`, win);
    setMsg(`✅ Cashed out @ ${multRef.current.toFixed(2)}x! Won KES ${win}`);
  };

  const spinWheel = () => {
    const cost = 20;
    if (balanceRef.current < cost) { setMsg("Need KES 20 to spin"); return; }
    updateBalance(balanceRef.current - cost);
    updateHouse(houseRef.current + cost);
    setSpinning(true); setSpinResult("");
    setTimeout(() => {
      const prizes = [0, 10, 20, 50, 0, 100, 5, 200];
      const win = prizes[Math.floor(Math.random() * prizes.length)];
      setSpinning(false);
      if (win > 0) {
        updateBalance(balanceRef.current + win);
        updateHouse(houseRef.current - win);
        addHistory("Spin Wheel Won", win);
        setSpinResult(`🎉 You won KES ${win}!`);
      } else {
        addHistory("Spin Wheel - Lost", -cost);
        setSpinResult("😢 No win, try again!");
      }
    }, 2000);
  };

  const withdraw = () => {
    const w = Number(withdrawAmt);
    if (!w || w > balanceRef.current) { setMsg("Invalid withdraw or low balance"); return; }
    updateBalance(balanceRef.current - w);
    addHistory(`Withdraw to M-PESA ${phone || ""}`, -w);
    setMsg(`✅ Withdraw KES ${w} requested! (Test mode - recorded in history)`);
    setWithdrawAmt("");
  };

  const tabStyle = (active: boolean) => ({ flex: 1, padding: "12px 4px", borderRadius: 10, border: "none", background: active ? "#e11d48" : "#2a2a3a", color: "white", fontWeight: "bold" as const, fontSize: 12 });

  return (
    <main style={{ maxWidth: 460, margin: "0 auto", padding: 16, fontFamily: "sans-serif", background: "#0f0f1a", minHeight: "100vh", color: "white" }}>
      <h1 style={{ textAlign: "center", margin: "10px 0" }}>🎰 Kirimi Casino</h1>
      <p style={{ textAlign: "center", fontSize: 20, margin: "4px 0" }}>Balance: <b style={{ color: "#22c55e" }}>KES {balance}</b></p>
      <p style={{ textAlign: "center", fontSize: 12, color: "#aaa", margin: "0 0 12px" }}>House: KES {house}</p>

      {/* TOP TABS - Tap to switch */}
      <div style={{ display: "flex", gap: 6, position: "sticky", top: 0, background: "#0f0f1a", padding: "8px 0", zIndex: 10 }}>
        <button onClick={() => setTab("home")} style={tabStyle(tab === "home")}>🏠 HOME</button>
        <button onClick={() => setTab("aviator")} style={tabStyle(tab === "aviator")}>✈️ AVIATOR</button>
        <button onClick={() => setTab("spin")} style={tabStyle(tab === "spin")}>🎡 SPIN</button>
        <button onClick={() => setTab("wallet")} style={tabStyle(tab === "wallet")}>💰 WALLET</button>
        <button onClick={() => setTab("history")} style={tabStyle(tab === "history")}>📜 HISTORY</button>
      </div>

      {msg && <p style={{ textAlign: "center", background: "#1e1e2e", padding: 10, borderRadius: 8 }}>{msg}</p>}

      {tab === "home" && (
        <div>
          <div onClick={() => setTab("aviator")} style={{ background: "#e11d48", padding: 20, borderRadius: 14, marginTop: 10, cursor: "pointer" }}>
            <div style={{ fontSize: 40 }}>✈️</div><h2 style={{ margin: "6px 0" }}>Aviator</h2><p style={{ margin: 0 }}>Cash out before crash! Tap to play →</p>
          </div>
          <div onClick={() => setTab("spin")} style={{ background: "#eab308", color: "black", padding: 20, borderRadius: 14, marginTop: 10, cursor: "pointer" }}>
            <div style={{ fontSize: 40 }}>🎡</div><h2 style={{ margin: "6px 0" }}>Spin Wheel</h2><p style={{ margin: 0 }}>KES 20 per spin, win up to 200! Tap to play →</p>
          </div>
          <div onClick={() => setTab("wallet")} style={{ background: "#16a34a", padding: 20, borderRadius: 14, marginTop: 10, cursor: "pointer" }}>
            <div style={{ fontSize: 40 }}>💰</div><h2 style={{ margin: "6px 0" }}>Wallet</h2><p style={{ margin: 0 }}>Deposit & Withdraw via M-PESA →</p>
          </div>
          <div onClick={() => setTab("history")} style={{ background: "#1e1e2e", padding: 20, borderRadius: 14, marginTop: 10, cursor: "pointer" }}>
            <div style={{ fontSize: 40 }}>📜</div><h2 style={{ margin: "6px 0" }}>History</h2><p style={{ margin: 0 }}>See where your money went →</p>
          </div>
        </div>
      )}

      {tab === "aviator" && (
        <div style={{ background: "#1e1e2e", padding: 20, borderRadius: 12, marginTop: 12, textAlign: "center" }}>
          <div style={{ fontSize: 60 }}>{flying ? "✈️" : "🛬"}</div>
          <div style={{ fontSize: 48, fontWeight: "bold", color: flying ? "#22c55e" : "white" }}>{multiplier.toFixed(2)}x</div>
          <input value={bet} onChange={(e) => setBet(e.target.value)} type="number" placeholder="Bet amount" style={{ width: "100%", padding: 12, borderRadius: 8, border: "none", margin: "10px 0" }} />
          {!flying ? <button onClick={startAviator} style={{ width: "100%", padding: 14, background: "#e11d48", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>START FLY ✈️</button>
          : <button onClick={cashOut} style={{ width: "100%", padding: 14, background: "#22c55e", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>CASH OUT @ {multiplier.toFixed(2)}x</button>}
          <button onClick={() => setTab("wallet")} style={{ width: "100%", padding: 10, background: "transparent", color: "#aaa", border: "1px solid #444", borderRadius: 8, marginTop: 10 }}>Low balance? Go to Wallet →</button>
        </div>
      )}

      {tab === "spin" && (
        <div style={{ background: "#1e1e2e", padding: 20, borderRadius: 12, marginTop: 12, textAlign: "center" }}>
          <div style={{ fontSize: 80 }}>{spinning ? "🌀" : "🎡"}</div>
          <p>Spin costs KES 20 — Win up to KES 200!</p>
          <button onClick={spinWheel} disabled={spinning} style={{ width: "100%", padding: 14, background: "#eab308", color: "black", border: "none", borderRadius: 8, fontWeight: "bold" }}>{spinning ? "Spinning..." : "SPIN NOW 🎡"}</button>
          {spinResult && <p style={{ marginTop: 12, fontSize: 18, fontWeight: "bold" }}>{spinResult}</p>}
          <button onClick={() => setTab("history")} style={{ width: "100%", padding: 10, background: "transparent", color: "#aaa", border: "1px solid #444", borderRadius: 8, marginTop: 10 }}>See History →</button>
        </div>
      )}

      {tab === "wallet" && (
        <div style={{ background: "#1e1e2e", padding: 16, borderRadius: 12, marginTop: 12 }}>
          <h3>💰 Wallet</h3>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0712345678" style={{ width: "100%", padding: 12, margin: "6px 0", borderRadius: 8, border: "none" }} />
          <label>Deposit Amount</label>
          <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="100" type="number" style={{ width: "100%", padding: 12, margin: "6px 0", borderRadius: 8, border: "none" }} />
          <button onClick={depositMpesa} disabled={loading} style={{ width: "100%", padding: 14, background: "#16a34a", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>{loading ? "Sending..." : "Deposit via M-PESA"}</button>
          <label style={{ display: "block", marginTop: 16 }}>Withdraw Amount</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input value={withdrawAmt} onChange={(e) => setWithdrawAmt(e.target.value)} placeholder="50" type="number" style={{ flex: 1, padding: 12, borderRadius: 8, border: "none" }} />
            <button onClick={withdraw} style={{ padding: "12px 16px", background: "#3b82f6", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>Withdraw</button>
          </div>
          <button onClick={() => setTab("aviator")} style={{ width: "100%", padding: 12, background: "#e11d48", color: "white", border: "none", borderRadius: 8, fontWeight: "bold", marginTop: 16 }}>Play Aviator →</button>
        </div>
      )}

      {tab === "history" && (
        <div style={{ background: "#1e1e2e", padding: 16, borderRadius: 12, marginTop: 12 }}>
          <h3>📜 Where Your Money Went</h3>
          {history.length === 0 && <p style={{ color: "#aaa" }}>No bets yet. Play Aviator or Spin!</p>}
          {history.map((h) => (
            <div key={h.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #333" }}>
              <span>{h.text}</span>
              <b style={{ color: h.amount >= 0 ? "#22c55e" : "#ef4444" }}>{h.amount >= 0 ? "+" : ""}{h.amount}</b>
            </div>
          ))}
          <button onClick={() => setTab("home")} style={{ width: "100%", padding: 12, background: "#333", color: "white", border: "none", borderRadius: 8, marginTop: 12 }}>← Back to Home</button>
        </div>
      )}
    </main>
  );
}
