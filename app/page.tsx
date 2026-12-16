"use client";
import { useState, useEffect, useRef } from "react";

type Hist = { id: number; text: string; amount: number };
type Tab = "home" | "aviator" | "spin" | "wallet" | "history";

const SEGMENTS = [0, 1, 10, 30, 100, 1, 10, 0];

function getTabStyle(active: boolean) {
  return {
    flex: 1,
    padding: "12px 4px",
    borderRadius: 10,
    border: "none",
    background: active ? "#e11d48" : "#2a2a3a",
    color: "white",
    fontWeight: "bold",
    fontSize: 12,
  };
}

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
  const [spinStake, setSpinStake] = useState("10");
  const [spinning, setSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState("");
  const [rotation, setRotation] = useState(0);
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
        setMsg("Check phone! Enter M-PESA PIN.");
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
        addHistory("Aviator CRASH - Lost", -b);
        setMsg("CRASHED! Lost KES " + b);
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
    addHistory("Aviator Cash Out", win);
    setMsg("Cashed out! Won KES " + win);
  };

  const spinWheel = () => {
    const stake = Number(spinStake);
    if (!stake || stake > balanceRef.current) { setMsg("Invalid stake or low balance"); return; }
    updateBalance(balanceRef.current - stake);
    updateHouse(houseRef.current + stake);
    setSpinning(true); setSpinResult(""); setMsg("");
    const weighted = [0, 0, 0, 1, 1, 10, 10, 30, 100];
    const landedMult = weighted[Math.floor(Math.random() * weighted.length)];
    const segIndex = SEGMENTS.indexOf(landedMult);
    const segAngle = 360 / SEGMENTS.length;
    const targetAngle = 360 * 5 + (360 - segIndex * segAngle - segAngle / 2);
    setRotation(targetAngle);
    setTimeout(() => {
      setSpinning(false);
      const win = stake * landedMult;
      if (landedMult === 0) {
        addHistory("Spin Stake " + stake + " - Landed 0x", -stake);
        setSpinResult("Landed 0x - Lost KES " + stake);
      } else {
        updateBalance(balanceRef.current + win);
        updateHouse(houseRef.current - (win - stake));
        addHistory("Spin Stake " + stake + " - Landed " + landedMult + "x", win);
        setSpinResult("Landed " + landedMult + "x! Stake " + stake + " Won KES " + win + "!");
      }
      setRotation(targetAngle % 360);
    }, 3000);
  };

  const withdraw = () => {
    const w = Number(withdrawAmt);
    if (!w || w > balanceRef.current) { setMsg("Invalid withdraw or low balance"); return; }
    updateBalance(balanceRef.current - w);
    addHistory("Withdraw to M-PESA", -w);
    setMsg("Withdraw KES " + w + " requested! (Test mode)");
    setWithdrawAmt("");
  };

  return (
    <main style={{ maxWidth: 460, margin: "0 auto", padding: 16, fontFamily: "sans-serif", background: "#0f0f1a", minHeight: "100vh", color: "white" }}>
      <h1 style={{ textAlign: "center" }}>Kirimi Casino</h1>
      <p style={{ textAlign: "center", fontSize: 20 }}>Balance: <b style={{ color: "#22c55e" }}>KES {balance}</b></p>
      <p style={{ textAlign: "center", fontSize: 12, color: "#aaa" }}>House: KES {house}</p>
      <div style={{ display: "flex", gap: 6, position: "sticky", top: 0, background: "#0f0f1a", padding: "8px 0", zIndex: 10 }}>
        <button onClick={() => setTab("home")} style={getTabStyle(tab === "home")}>HOME</button>
        <button onClick={() => setTab("aviator")} style={getTabStyle(tab === "aviator")}>AVIATOR</button>
        <button onClick={() => setTab("spin")} style={getTabStyle(tab === "spin")}>SPIN</button>
        <button onClick={() => setTab("wallet")} style={getTabStyle(tab === "wallet")}>WALLET</button>
        <button onClick={() => setTab("history")} style={getTabStyle(tab === "history")}>HISTORY</button>
      </div>
      {msg && <p style={{ textAlign: "center", background: "#1e1e2e", padding: 10, borderRadius: 8 }}>{msg}</p>}
      {tab === "home" && (
        <div>
          <div onClick={() => setTab("aviator")} style={{ background: "#e11d48", padding: 20, borderRadius: 14, marginTop: 10 }}><div style={{ fontSize: 40 }}>✈️</div><h2>Aviator</h2><p>Cash out before crash! Tap</p></div>
          <div onClick={() => setTab("spin")} style={{ background: "#eab308", color: "black", padding: 20, borderRadius: 14, marginTop: 10 }}><div style={{ fontSize: 40 }}>🎡</div><h2>Spin Wheel - Win up to 100x!</h2><p>Stake x 0, 1, 10, 30, 100. Tap</p></div>
          <div onClick={() => setTab("wallet")} style={{ background: "#16a34a", padding: 20, borderRadius: 14, marginTop: 10 }}><div style={{ fontSize: 40 }}>💰</div><h2>Wallet</h2><p>Deposit and Withdraw</p></div>
        </div>
      )}
      {tab === "aviator" && (
        <div style={{ background: "#1e1e2e", padding: 20, borderRadius: 12, marginTop: 12, textAlign: "center" }}>
          <div style={{ fontSize: 60 }}>{flying ? "✈️" : "🛬"}</div>
          <div style={{ fontSize: 48, fontWeight: "bold", color: flying ? "#22c55e" : "white" }}>{multiplier.toFixed(2)}x</div>
          <input value={bet} onChange={(e) => setBet(e.target.value)} type="number" style={{ width: "100%", padding: 12, borderRadius: 8, border: "none", margin: "10px 0" }} />
          {!flying ? <button onClick={startAviator} style={{ width: "100%", padding: 14, background: "#e11d48", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>START FLY</button>
          : <button onClick={cashOut} style={{ width: "100%", padding: 14, background: "#22c55e", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>CASH OUT @ {multiplier.toFixed(2)}x</button>}
        </div>
      )}
      {tab === "spin" && (
        <div style={{ background: "#1e1e2e", padding: 20, borderRadius: 12, marginTop: 12, textAlign: "center" }}>
          <div style={{ fontSize: 28, fontWeight: "bold" }}>SPIN WHEEL</div>
          <p style={{ color: "#aaa" }}>Win = Stake x Multiplier</p>
          <div style={{ position: "relative", width: 260, height: 260, margin: "16px auto" }}>
            <div style={{ position: "absolute", top: -8, left: "50%", transform: "translateX(-50%)", fontSize: 30, zIndex: 2 }}>▼</div>
            <div style={{ width: 260, height: 260, borderRadius: "50%", border: "6px solid gold", background: "conic-gradient(#ef4444 0 45deg, #ec4899 45deg 90deg, #f59e0b 90deg 135deg, #3b82f6 135deg 180deg, #22c55e 180deg 225deg, #a855f7 225deg 270deg, #eab308 270deg 315deg, #ef4444 315deg 360deg)", transform: "rotate(" + rotation + "deg)", transition: spinning ? "transform 3s cubic-bezier(0.1, 0.8, 0.1, 1)" : "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ background: "white", color: "black", width: 90, height: 90, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 13, textAlign: "center" }}>0 / 1 / 10<br />30 / 100x</div>
            </div>
          </div>
          <label>Your Stake (KES)</label>
          <input value={spinStake} onChange={(e) => setSpinStake(e.target.value)} type="number" style={{ width: "100%", padding: 12, borderRadius: 8, border: "none", margin: "8px 0" }} />
          <p style={{ fontSize: 13, color: "#aaa" }}>Stake {spinStake || 0} - If you land 10x you win {Number(spinStake || 0) * 10} | 100x you win {Number(spinStake || 0) * 100}</p>
          <button onClick={spinWheel} disabled={spinning} style={{ width: "100%", padding: 16, background: "#eab308", color: "black", border: "none", borderRadius: 8, fontWeight: "bold", fontSize: 18 }}>{spinning ? "SPINNING..." : "SPIN NOW"}</button>
          {spinResult && <p style={{ marginTop: 14, fontSize: 18, fontWeight: "bold" }}>{spinResult}</p>}
        </div>
      )}
      {tab === "wallet" && (
        <div style={{ background: "#1e1e2e", padding: 16, borderRadius: 12, marginTop: 12 }}>
          <h3>Wallet</h3>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0712345678" style={{ width: "100%", padding: 12, margin: "6px 0", borderRadius: 8, border: "none" }} />
          <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Deposit Amount" type="number" style={{ width: "100%", padding: 12, margin: "6px 0", borderRadius: 8, border: "none" }} />
          <button onClick={depositMpesa} disabled={loading} style={{ width: "100%", padding: 14, background: "#16a34a", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>{loading ? "Sending..." : "Deposit via M-PESA"}</button>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <input value={withdrawAmt} onChange={(e) => setWithdrawAmt(e.target.value)} placeholder="Withdraw amount" type="number" style={{ flex: 1, padding: 12, borderRadius: 8, border: "none" }} />
            <button onClick={withdraw} style={{ padding: "12px 16px", background: "#3b82f6", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>Withdraw</button>
          </div>
        </div>
      )}
      {tab === "history" && (
        <div style={{ background: "#1e1e2e", padding: 16, borderRadius: 12, marginTop: 12 }}>
          <h3>History</h3>
          {history.length === 0 && <p style={{ color: "#aaa" }}>No bets yet.</p>}
          {history.map((h) => (
            <div key={h.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #333" }}>
              <span>{h.text}</span>
              <b style={{ color: h.amount >= 0 ? "#22c55e" : "#ef4444" }}>{h.amount >= 0 ? "+" : ""}{h.amount}</b>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
