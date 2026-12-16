"use client";
import { useState, useEffect, useRef } from "react";

type Hist = { id: number; text: string; amount: number };
type Tab = "home" | "aviator" | "spin" | "wallet" | "history";

const SEGMENTS = [0, 1, 10, 30, 100, 1, 10, 0];

function getTabStyle(active: boolean) {
  return { flex: 1, padding: "12px 4px", borderRadius: 10, border: "none", background: active ? "#e11d48" : "#2a2a3a", color: "white", fontWeight: "bold", fontSize: 12 };
}

export default function Home() {
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState(0);
  const [house, setHouse] = useState(0);
  const [history, setHistory] = useState<Hist[]>([]);
  const [pastCrashes, setPastCrashes] = useState<number[]>([6.35, 1.85, 10.62, 2.64, 5.70, 1.81, 4.77]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [tab, setTab] = useState<Tab>("aviator");
  const [multiplier, setMultiplier] = useState(1.0);
  const [flying, setFlying] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const [countdown, setCountdown] = useState(5);
  const [bet1, setBet1] = useState("10");
  const [bet2, setBet2] = useState("10");
  const [placed1, setPlaced1] = useState(false);
  const [placed2, setPlaced2] = useState(false);
  const [spinStake, setSpinStake] = useState("10");
  const [spinning, setSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState("");
  const [rotation, setRotation] = useState(0);
  const [withdrawAmt, setWithdrawAmt] = useState("");
  const timer = useRef<any>(null);
  const balanceRef = useRef(0);
  const houseRef = useRef(0);
  const multRef = useRef(1.0);
  const crashRef = useRef(0);
  const bet1Ref = useRef(0);
  const bet2Ref = useRef(0);

  useEffect(() => {
    const b = localStorage.getItem("kirimi_balance");
    const h = localStorage.getItem("kirimi_house");
    const hist = localStorage.getItem("kirimi_history");
    if (b) { setBalance(Number(b)); balanceRef.current = Number(b); }
    if (h) { setHouse(Number(h)); houseRef.current = Number(h); }
    if (hist) setHistory(JSON.parse(hist));
  }, []);

  // Auto round loop like Spribe - waiting 5s -> flying -> crash -> waiting
  useEffect(() => {
    if (!waiting) return;
    if (countdown <= 0) { startRound(); return; }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [waiting, countdown]);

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

  const startRound = () => {
    const crash = 1 + Math.random() * 9;
    crashRef.current = crash;
    multRef.current = 1.0; setMultiplier(1.0);
    setWaiting(false); setFlying(true);
    setPlaced1(false); setPlaced2(false);
    timer.current = setInterval(() => {
      const next = multRef.current + 0.02;
      multRef.current = next; setMultiplier(next);
      if (next >= crash) {
        clearInterval(timer.current);
        setFlying(false);
        setPastCrashes((p) => [Number(crash.toFixed(2)), ...p].slice(0, 7));
        // Auto lose if still placed and not cashed
        if (bet1Ref.current > 0) addHistory("Aviator Crash - Lost Bet 1", -bet1Ref.current);
        if (bet2Ref.current > 0) addHistory("Aviator Crash - Lost Bet 2", -bet2Ref.current);
        bet1Ref.current = 0; bet2Ref.current = 0;
        setMsg("CRASHED at " + crash.toFixed(2) + "x!");
        setTimeout(() => { setWaiting(true); setCountdown(5); setMsg("Next round in 5s - Place your bets!"); }, 2000);
      }
    }, 50);
  };

  const placeBet1 = () => {
    const b = Number(bet1);
    if (!b || b > balanceRef.current) { setMsg("Low balance for Bet 1"); return; }
    updateBalance(balanceRef.current - b);
    updateHouse(houseRef.current + b);
    bet1Ref.current = b; setPlaced1(true);
    setMsg("Bet 1 placed: KES " + b + " - Waiting to cash out");
  };
  const placeBet2 = () => {
    const b = Number(bet2);
    if (!b || b > balanceRef.current) { setMsg("Low balance for Bet 2"); return; }
    updateBalance(balanceRef.current - b);
    updateHouse(houseRef.current + b);
    bet2Ref.current = b; setPlaced2(true);
    setMsg("Bet 2 placed: KES " + b);
  };
  const cashOut1 = () => {
    if (!flying || !placed1) return;
    const win = Math.round(bet1Ref.current * multRef.current * 100) / 100;
    updateBalance(balanceRef.current + win);
    updateHouse(houseRef.current - (win - bet1Ref.current));
    addHistory("Aviator Cash Out Bet 1 @ " + multRef.current.toFixed(2) + "x", win);
    setMsg("Bet 1 Cashed Out @ " + multRef.current.toFixed(2) + "x! Won KES " + win);
    bet1Ref.current = 0; setPlaced1(false);
  };
  const cashOut2 = () => {
    if (!flying || !placed2) return;
    const win = Math.round(bet2Ref.current * multRef.current * 100) / 100;
    updateBalance(balanceRef.current + win);
    updateHouse(houseRef.current - (win - bet2Ref.current));
    addHistory("Aviator Cash Out Bet 2 @ " + multRef.current.toFixed(2) + "x", win);
    setMsg("Bet 2 Cashed Out @ " + multRef.current.toFixed(2) + "x! Won KES " + win);
    bet2Ref.current = 0; setPlaced2(false);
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
        setSpinResult("Landed " + landedMult + "x! Won KES " + win + "!");
      }
      setRotation(targetAngle % 360);
    }, 3000);
  };
  const withdraw = () => {
    const w = Number(withdrawAmt);
    if (!w || w > balanceRef.current) { setMsg("Invalid withdraw"); return; }
    updateBalance(balanceRef.current - w);
    addHistory("Withdraw to M-PESA", -w);
    setMsg("Withdraw KES " + w + " requested! (Test mode)");
    setWithdrawAmt("");
  };

  const changeBet = (which: number, delta: number) => {
    if (which === 1) setBet1(String(Math.max(1, Number(bet1) + delta)));
    else setBet2(String(Math.max(1, Number(bet2) + delta)));
  };

  return (
    <main style={{ maxWidth: 460, margin: "0 auto", padding: 10, fontFamily: "sans-serif", background: "#0a0a12", minHeight: "100vh", color: "white" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 4px" }}>
        <b style={{ fontSize: 18 }}>🎰 Kirimi</b>
        <b style={{ color: "#22c55e", fontSize: 18 }}>{balance.toFixed(2)} KES</b>
      </div>
      <div style={{ display: "flex", gap: 6, padding: "8px 0", overflowX: "auto", whiteSpace: "nowrap" }}>
        <button onClick={() => setTab("home")} style={getTabStyle(tab === "home")}>HOME</button>
        <button onClick={() => setTab("aviator")} style={getTabStyle(tab === "aviator")}>AVIATOR</button>
        <button onClick={() => setTab("spin")} style={getTabStyle(tab === "spin")}>SPIN</button>
        <button onClick={() => setTab("wallet")} style={getTabStyle(tab === "wallet")}>WALLET</button>
        <button onClick={() => setTab("history")} style={getTabStyle(tab === "history")}>HISTORY</button>
      </div>
      {msg && <p style={{ textAlign: "center", background: "#1e1e2e", padding: 10, borderRadius: 8, fontSize: 13 }}>{msg}</p>}

      {tab === "aviator" && (
        <div>
          {/* Top history like Spribe */}
          <div style={{ display: "flex", gap: 14, overflowX: "auto", padding: "8px 4px", fontWeight: "bold" }}>
            {pastCrashes.map((c, i) => (
              <span key={i} style={{ color: c < 2 ? "#38bdf8" : c < 10 ? "#c084fc" : "#f472b6" }}>{c.toFixed(2)}x</span>
            ))}
          </div>
          {/* Game area */}
          <div style={{ background: "#000", borderRadius: 16, overflow: "hidden", border: "1px solid #333", position: "relative", height: 220 }}>
            <div style={{ background: "#b45309", textAlign: "center", padding: 6, fontWeight: "bold" }}>FUN MODE</div>
            <div style={{ position: "relative", height: 180, background: "radial-gradient(circle at 50% 100%, #1e1b4b, #000)" }}>
              {waiting ? (
                <div style={{ textAlign: "center", paddingTop: 50 }}>
                  <div style={{ fontSize: 32, fontWeight: "bold" }}>Waiting for next round</div>
                  <div style={{ fontSize: 48, color: "#facc15" }}>{countdown}s</div>
                  <div style={{ fontSize: 13, color: "#aaa" }}>Place your bets now!</div>
                </div>
              ) : (
                <div style={{ textAlign: "center", paddingTop: 30 }}>
                  <div style={{ fontSize: 24 }}>✈️</div>
                  <div style={{ fontSize: 64, fontWeight: "bold", color: flying ? "white" : "#ef4444" }}>{multiplier.toFixed(2)}x</div>
                  <div style={{ height: 4, background: "#ef4444", width: Math.min(100, multiplier * 10) + "%", margin: "10px auto", borderRadius: 4 }} />
                </div>
              )}
              <div style={{ position: "absolute", bottom: 8, right: 10, background: "#222", padding: "4px 10px", borderRadius: 20, fontSize: 12 }}>204 online</div>
            </div>
          </div>

          {/* Bet Panel 1 */}
          <div style={{ background: "#1a1a1a", borderRadius: 14, padding: 12, marginTop: 12 }}>
            <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 10, color: "#aaa" }}><span>Bet</span><span>Auto</span></div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#222", borderRadius: 20, padding: 6 }}>
                  <button onClick={() => changeBet(1, -10)} style={{ background: "#333", color: "white", border: "none", borderRadius: "50%", width: 32, height: 32 }}>-</button>
                  <b>{Number(bet1).toFixed(2)}</b>
                  <button onClick={() => changeBet(1, 10)} style={{ background: "#333", color: "white", border: "none", borderRadius: "50%", width: 32, height: 32 }}>+</button>
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  <button onClick={() => setBet1("100")} style={{ flex: 1, background: "#222", color: "white", border: "none", padding: 6, borderRadius: 20 }}>100</button>
                  <button onClick={() => setBet1("200")} style={{ flex: 1, background: "#222", color: "white", border: "none", padding: 6, borderRadius: 20 }}>200</button>
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                  <button onClick={() => setBet1("500")} style={{ flex: 1, background: "#222", color: "white", border: "none", padding: 6, borderRadius: 20 }}>500</button>
                  <button onClick={() => setBet1("10000")} style={{ flex: 1, background: "#222", color: "white", border: "none", padding: 6, borderRadius: 20 }}>10,000</button>
                </div>
              </div>
              {!placed1 ? (
                <button onClick={placeBet1} style={{ flex: 1, background: "#22c55e", color: "white", border: "none", borderRadius: 12, fontWeight: "bold", fontSize: 20 }}>Bet<br /><span style={{ fontSize: 18 }}>{Number(bet1).toFixed(2)} KES</span></button>
              ) : (
                <button onClick={cashOut1} disabled={!flying} style={{ flex: 1, background: "#f59e0b", color: "white", border: "none", borderRadius: 12, fontWeight: "bold", fontSize: 20 }}>Cash Out<br /><span style={{ fontSize: 18 }}>{(Number(bet1) * multiplier).toFixed(2)} KES</span></button>
              )}
            </div>
          </div>

          {/* Bet Panel 2 */}
          <div style={{ background: "#1a1a1a", borderRadius: 14, padding: 12, marginTop: 12 }}>
            <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 10, color: "#aaa" }}><span>Bet</span><span>Auto</span></div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#222", borderRadius: 20, padding: 6 }}>
                  <button onClick={() => changeBet(2, -10)} style={{ background: "#333", color: "white", border: "none", borderRadius: "50%", width: 32, height: 32 }}>-</button>
                  <b>{Number(bet2).toFixed(2)}</b>
                  <button onClick={() => changeBet(2, 10)} style={{ background: "#333", color: "white", border: "none", borderRadius: "50%", width: 32, height: 32 }}>+</button>
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  <button onClick={() => setBet2("100")} style={{ flex: 1, background: "#222", color: "white", border: "none", padding: 6, borderRadius: 20 }}>100</button>
                  <button onClick={() => setBet2("200")} style={{ flex: 1, background: "#222", color: "white", border: "none", padding: 6, borderRadius: 20 }}>200</button>
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                  <button onClick={() => setBet2("500")} style={{ flex: 1, background: "#222", color: "white", border: "none", padding: 6, borderRadius: 20 }}>500</button>
                  <button onClick={() => setBet2("10000")} style={{ flex: 1, background: "#222", color: "white", border: "none", padding: 6, borderRadius: 20 }}>10,000</button>
                </div>
              </div>
              {!placed2 ? (
                <button onClick={placeBet2} style={{ flex: 1, background: "#22c55e", color: "white", border: "none", borderRadius: 12, fontWeight: "bold", fontSize: 20 }}>Bet<br /><span style={{ fontSize: 18 }}>{Number(bet2).toFixed(2)} KES</span></button>
              ) : (
                <button onClick={cashOut2} disabled={!flying} style={{ flex: 1, background: "#f59e0b", color: "white", border: "none", borderRadius: 12, fontWeight: "bold", fontSize: 20 }}>Cash Out<br /><span style={{ fontSize: 18 }}>{(Number(bet2) * multiplier).toFixed(2)} KES</span></button>
              )}
            </div>
          </div>

          <div style={{ background: "#1a1a1a", borderRadius: 14, padding: 12, marginTop: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", color: "#aaa" }}><span>All Bets</span><span>Previous</span><span>Top</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
              <span>{history.length} Bets</span><b>{balance.toFixed(2)}</b>
            </div>
            <div style={{ fontSize: 12, color: "#aaa" }}>Total win KES</div>
          </div>
        </div>
      )}

      {tab === "home" && (
        <div>
          <div onClick={() => setTab("aviator")} style={{ background: "#e11d48", padding: 20, borderRadius: 14, marginTop: 10 }}><h2>Aviator - Like Spribe</h2><p>Tap to play</p></div>
          <div onClick={() => setTab("spin")} style={{ background: "#eab308", color: "black", padding: 20, borderRadius: 14, marginTop: 10 }}><h2>Spin Wheel - 100x</h2><p>Tap to play</p></div>
          <div onClick={() => setTab("wallet")} style={{ background: "#16a34a", padding: 20, borderRadius: 14, marginTop: 10 }}><h2>Wallet</h2><p>Deposit and Withdraw</p></div>
        </div>
      )}
      {tab === "spin" && (
        <div style={{ background: "#1e1e2e", padding: 20, borderRadius: 12, marginTop: 12, textAlign: "center" }}>
          <div style={{ fontSize: 28, fontWeight: "bold" }}>SPIN WHEEL</div>
          <p>Win = Stake x Multiplier</p>
          <div style={{ position: "relative", width: 260, height: 260, margin: "16px auto" }}>
            <div style={{ position: "absolute", top: -8, left: "50%", transform: "translateX(-50%)", fontSize: 30, zIndex: 2 }}>▼</div>
            <div style={{ width: 260, height: 260, borderRadius: "50%", border: "6px solid gold", background: "conic-gradient(#ef4444 0 45deg, #ec4899 45deg 90deg, #f59e0b 90deg 135deg, #3b82f6 135deg 180deg, #22c55e 180deg 225deg, #a855f7 225deg 270deg, #eab308 270deg 315deg, #ef4444 315deg 360deg)", transform: "rotate(" + rotation + "deg)", transition: spinning ? "transform 3s cubic-bezier(0.1, 0.8, 0.1, 1)" : "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ background: "white", color: "black", width: 90, height: 90, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 13 }}>0 / 1 / 10<br />30 / 100x</div>
            </div>
          </div>
          <input value={spinStake} onChange={(e) => setSpinStake(e.target.value)} type="number" style={{ width: "100%", padding: 12, borderRadius: 8, border: "none", margin: "8px 0" }} />
          <button onClick={spinWheel} disabled={spinning} style={{ width: "100%", padding: 16, background: "#eab308", color: "black", border: "none", borderRadius: 8, fontWeight: "bold" }}>{spinning ? "SPINNING..." : "SPIN NOW"}</button>
          {spinResult && <p style={{ marginTop: 12, fontWeight: "bold" }}>{spinResult}</p>}
        </div>
      )}
      {tab === "wallet" && (
        <div style={{ background: "#1e1e2e", padding: 16, borderRadius: 12, marginTop: 12 }}>
          <h3>Wallet</h3>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0712345678" style={{ width: "100%", padding: 12, margin: "6px 0", borderRadius: 8, border: "none" }} />
          <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Deposit Amount" type="number" style={{ width: "100%", padding: 12, margin: "6px 0", borderRadius: 8, border: "none" }} />
          <button onClick={depositMpesa} disabled={loading} style={{ width: "100%", padding: 14, background: "#16a34a", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>{loading ? "Sending..." : "Deposit via M-PESA"}</button>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <input value={withdrawAmt} onChange={(e) => setWithdrawAmt(e.target.value)} placeholder="Withdraw" type="number" style={{ flex: 1, padding: 12, borderRadius: 8, border: "none" }} />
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
              <span>{h.text}</span><b style={{ color: h.amount >= 0 ? "#22c55e" : "#ef4444" }}>{h.amount >= 0 ? "+" : ""}{h.amount}</b>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
