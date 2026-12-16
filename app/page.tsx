"use client";
import { useState, useEffect, useRef } from "react";

type Hist = { id: number; text: string; amount: number };
type Tab = "home" | "aviator" | "spin" | "trade" | "wallet" | "history";

const SEGMENTS = "0,1,10,30,100,1,10,0".split(",").map(Number);

function getTabStyle(active: boolean) {
  return { flex: 1, padding: "12px 4px", borderRadius: 10, border: "none", background: active ? "#e11d48" : "#2a2a3a", color: "white", fontWeight: "bold", fontSize: 12 };
}

export default function Home() {
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState(0);
  const [house, setHouse] = useState(0);
  const [history, setHistory] = useState<Hist[]>([]);
  const [pastCrashes, setPastCrashes] = useState("6.35,1.85,10.62,2.64,5.70,1.81,4.77".split(",").map(Number));
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [tab, setTab] = useState<Tab>("trade");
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

  // TRADE - BuySell254 style
  const [rate, setRate] = useState(0.0125);
  const [tradeAmt, setTradeAmt] = useState("100");
  const [inTrade, setInTrade] = useState(false);
  const [buyRate, setBuyRate] = useState(0);
  const [buyAmt, setBuyAmt] = useState(0);
  const [chart, setChart] = useState<number[]>([]);
  const [liveProfit, setLiveProfit] = useState(0);

  const timer = useRef<any>(null);
  const balanceRef = useRef(0);
  const houseRef = useRef(0);
  const multRef = useRef(1.0);
  const bet1Ref = useRef(0);
  const bet2Ref = useRef(0);
  const rateRef = useRef(0.0125);

  useEffect(() => {
    const b = localStorage.getItem("kirimi_balance");
    const h = localStorage.getItem("kirimi_house");
    const hist = localStorage.getItem("kirimi_history");
    if (b) { setBalance(Number(b)); balanceRef.current = Number(b); }
    if (h) { setHouse(Number(h)); houseRef.current = Number(h); }
    if (hist) setHistory(JSON.parse(hist));
    let pts: number[] = [];
    for (let i = 0; i < 40; i++) pts.push(0.0125 + (Math.random() - 0.5) * 0.01);
    setChart(pts);
  }, []);

  // Rate moves every 500ms like BuySell254
  useEffect(() => {
    const t = setInterval(() => {
      const change = (Math.random() - 0.48) * 0.004;
      let nr = rateRef.current + change;
      if (nr < 0.001) nr = 0.001;
      if (nr > 0.08) nr = 0.08;
      rateRef.current = nr;
      setRate(nr);
      setChart((prev) => {
        const next = [...prev, nr].slice(-50);
        return next;
      });
      if (inTrade) {
        const profit = Math.round(((nr - buyRate) / buyRate) * buyAmt * 100) / 100;
        setLiveProfit(profit);
      }
    }, 500);
    return () => clearInterval(t);
  }, [inTrade, buyRate, buyAmt]);

  // Aviator countdown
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
    const entry = { id: Date.now() + Math.random(), text, amount };
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, 30);
      localStorage.setItem("kirimi_history", JSON.stringify(next));
      return next;
    });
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
    multRef.current = 1.0; setMultiplier(1.0);
    setWaiting(false); setFlying(true);
    timer.current = setInterval(() => {
      const next = multRef.current + 0.02;
      multRef.current = next; setMultiplier(next);
      if (next >= crash) {
        clearInterval(timer.current); setFlying(false);
        setPastCrashes((p) => [Number(crash.toFixed(2)), ...p].slice(0, 7));
        if (bet1Ref.current > 0) addHistory("Aviator Crash - Lost Bet 1", -bet1Ref.current);
        if (bet2Ref.current > 0) addHistory("Aviator Crash - Lost Bet 2", -bet2Ref.current);
        bet1Ref.current = 0; bet2Ref.current = 0;
        setPlaced1(false); setPlaced2(false);
        setMsg("CRASHED at " + crash.toFixed(2) + "x!");
        setTimeout(() => { setWaiting(true); setCountdown(5); setMsg("Next round - Place bets!"); }, 2000);
      }
    }, 50);
  };
  const placeBet1 = () => {
    const b = Number(bet1);
    if (!b || b > balanceRef.current) { setMsg("Low balance Bet 1"); return; }
    updateBalance(balanceRef.current - b); updateHouse(houseRef.current + b);
    bet1Ref.current = b; setPlaced1(true); setMsg("Bet 1 placed: " + b);
  };
  const placeBet2 = () => {
    const b = Number(bet2);
    if (!b || b > balanceRef.current) { setMsg("Low balance Bet 2"); return; }
    updateBalance(balanceRef.current - b); updateHouse(houseRef.current + b);
    bet2Ref.current = b; setPlaced2(true); setMsg("Bet 2 placed: " + b);
  };
  const cashOut1 = () => {
    if (!flying || !placed1) return;
    const win = Math.round(bet1Ref.current * multRef.current * 100) / 100;
    updateBalance(balanceRef.current + win); updateHouse(houseRef.current - (win - bet1Ref.current));
    addHistory("Aviator Cash Out", win); setMsg("Bet 1 Won " + win);
    bet1Ref.current = 0; setPlaced1(false);
  };
  const cashOut2 = () => {
    if (!flying || !placed2) return;
    const win = Math.round(bet2Ref.current * multRef.current * 100) / 100;
    updateBalance(balanceRef.current + win); updateHouse(houseRef.current - (win - bet2Ref.current));
    addHistory("Aviator Cash Out", win); setMsg("Bet 2 Won " + win);
    bet2Ref.current = 0; setPlaced2(false);
  };

  const spinWheel = () => {
    const stake = Number(spinStake);
    if (!stake || stake > balanceRef.current) { setMsg("Invalid stake"); return; }
    updateBalance(balanceRef.current - stake); updateHouse(houseRef.current + stake);
    setSpinning(true); setSpinResult(""); setMsg("");
    const weighted = "0,0,0,1,1,10,10,30,100".split(",").map(Number);
    const landedMult = weighted[Math.floor(Math.random() * weighted.length)];
    const segIndex = SEGMENTS.indexOf(landedMult);
    const segAngle = 360 / SEGMENTS.length;
    const targetAngle = 360 * 5 + (360 - segIndex * segAngle - segAngle / 2);
    setRotation(targetAngle);
    setTimeout(() => {
      setSpinning(false);
      const win = stake * landedMult;
      if (landedMult === 0) { addHistory("Spin Landed 0x", -stake); setSpinResult("Landed 0x - Lost " + stake); }
      else { updateBalance(balanceRef.current + win); updateHouse(houseRef.current - (win - stake)); addHistory("Spin Landed " + landedMult + "x", win); setSpinResult("Landed " + landedMult + "x! Won " + win); }
      setRotation(targetAngle % 360);
    }, 3000);
  };
  const withdraw = () => {
    const w = Number(withdrawAmt);
    if (!w || w > balanceRef.current) { setMsg("Invalid withdraw"); return; }
    updateBalance(balanceRef.current - w); addHistory("Withdraw", -w);
    setMsg("Withdraw " + w + " requested! (Test mode)"); setWithdrawAmt("");
  };

  // TRADE functions
  const doBuy = () => {
    const a = Number(tradeAmt);
    if (!a || a > balanceRef.current) { setMsg("Low balance to BUY"); return; }
    updateBalance(balanceRef.current - a); updateHouse(houseRef.current + a);
    setBuyRate(rateRef.current); setBuyAmt(a); setInTrade(true); setLiveProfit(0);
    setMsg("BOUGHT KES " + a + " @ Rate " + rateRef.current.toFixed(4) + " - Wait for GREEN then SELL!");
  };
  const doSell = () => {
    if (!inTrade) { setMsg("Buy first!"); return; }
    const profit = Math.round(((rateRef.current - buyRate) / buyRate) * buyAmt * 100) / 100;
    const back = Math.round((buyAmt + profit) * 100) / 100;
    updateBalance(balanceRef.current + back); updateHouse(houseRef.current - profit);
    addHistory("Trade SELL @ " + rateRef.current.toFixed(4) + " Profit " + profit, back);
    setMsg(profit >= 0 ? "Sold! Profit +" + profit : "Sold! Loss " + profit);
    setInTrade(false); setLiveProfit(0);
  };

  const chartPoints = chart.map((v, i) => i * 8 + "," + (120 - (v / 0.08) * 120)).join(" ");
  const isUp = rate > buyRate;

  return (
    <main style={{ maxWidth: 460, margin: "0 auto", padding: 10, fontFamily: "sans-serif", background: "#0a0a12", minHeight: "100vh", color: "white" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <b>🎰 Kirimi</b><b style={{ color: "#22c55e" }}>{balance.toFixed(2)} KES</b>
      </div>
      <div style={{ display: "flex", gap: 6, padding: "8px 0", overflowX: "auto", whiteSpace: "nowrap" }}>
        <button onClick={() => setTab("home")} style={getTabStyle(tab === "home")}>HOME</button>
        <button onClick={() => setTab("aviator")} style={getTabStyle(tab === "aviator")}>AVIATOR</button>
        <button onClick={() => setTab("spin")} style={getTabStyle(tab === "spin")}>SPIN</button>
        <button onClick={() => setTab("trade")} style={getTabStyle(tab === "trade")}>TRADE</button>
        <button onClick={() => setTab("wallet")} style={getTabStyle(tab === "wallet")}>WALLET</button>
        <button onClick={() => setTab("history")} style={getTabStyle(tab === "history")}>HISTORY</button>
      </div>
      {msg && <p style={{ textAlign: "center", background: "#1e1e2e", padding: 10, borderRadius: 8, fontSize: 13 }}>{msg}</p>}

      {tab === "trade" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>👤 Fun Mode</span>
            <button style={{ background: "#7f1d1d", color: "white", border: "none", padding: "6px 14px", borderRadius: 6 }}>How to Trade</button>
            <span style={{ textAlign: "right" }}>Wallet:<br /><b style={{ color: "#22c55e" }}>KES {balance.toFixed(2)}</b></span>
          </div>
          <div style={{ textAlign: "center", margin: "8px 0" }}>
            <span style={{ fontSize: 28, color: "red" }}>Buy <span style={{ color: "#22c55e" }}>Sell</span> <b style={{ color: "#22c55e" }}>254</b></span>
          </div>
          {/* Chart like BuySell254 */}
          <div style={{ background: "black", borderRadius: 12, padding: 10, position: "relative", border: "1px solid #333" }}>
            <div style={{ position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)", background: "black", border: "2px solid white", padding: "4px 12px", borderRadius: 6, fontWeight: "bold", zIndex: 2 }}>Rate: {rate.toFixed(4)}</div>
            <svg width="100%" height="180" viewBox="0 0 400 130" style={{ marginTop: 30 }}>
              <line x1="0" y1="65" x2="400" y2="65" stroke="#555" strokeWidth="1" />
              <polyline points={chartPoints} fill="none" stroke="#22c55e" strokeWidth="2" />
            </svg>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#aaa" }}><span>0.12</span><span>0.06</span><span>0.00</span><span>-0.06</span><span>-0.12</span></div>
            {inTrade && <p style={{ textAlign: "center", color: liveProfit >= 0 ? "#22c55e" : "#ef4444", fontWeight: "bold" }}>In Trade: Bought @{buyRate.toFixed(4)} | Live P/L: {liveProfit >= 0 ? "+" : ""}{liveProfit.toFixed(2)} {liveProfit >= 0 ? "🟢 GREEN - SELL!" : "🔴 RED - Wait!"}</p>}
          </div>
          {/* Amount controls like photo */}
          <div style={{ background: "#111", borderRadius: 12, padding: 12, marginTop: 12 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ background: "#052e16", border: "1px solid #22c55e", padding: "6px 8px", borderRadius: 6 }}>1/2</span>
              <div style={{ flex: 1, display: "flex", alignItems: "center", background: "white", color: "black", borderRadius: 8, padding: 4 }}>
                <button onClick={() => setTradeAmt(String(Math.max(10, Number(tradeAmt) - 10)))} style={{ background: "#052e16", color: "white", border: "none", borderRadius: 6, padding: "4px 10px", fontWeight: "bold" }}>-</button>
                <input value={tradeAmt} onChange={(e) => setTradeAmt(e.target.value)} type="number" style={{ flex: 1, textAlign: "center", border: "none", outline: "none", fontSize: 18 }} />
                <button onClick={() => setTradeAmt(String(Number(tradeAmt) + 10))} style={{ background: "#052e16", color: "white", border: "none", borderRadius: 6, padding: "4px 10px", fontWeight: "bold" }}>+</button>
              </div>
              <button onClick={() => setTradeAmt(String(Number(tradeAmt) * 2))} style={{ background: "#052e16", color: "#22c55e", border: "1px solid #22c55e", padding: "8px 10px", borderRadius: 6, fontWeight: "bold" }}>x2</button>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button onClick={() => setTradeAmt("30")} style={{ flex: 1, background: "#052e16", color: "white", border: "1px solid #22c55e", padding: 10, borderRadius: 6 }}>30</button>
              <button onClick={() => setTradeAmt("70")} style={{ flex: 1, background: "#052e16", color: "white", border: "1px solid #22c55e", padding: 10, borderRadius: 6 }}>70</button>
              <button onClick={() => setTradeAmt("100")} style={{ flex: 1, background: "#052e16", color: "white", border: "1px solid #22c55e", padding: 10, borderRadius: 6 }}>100</button>
              <button onClick={() => setTradeAmt("100")} style={{ flex: 1, background: "#450a0a", color: "white", border: "1px solid #ef4444", padding: 10, borderRadius: 6 }}>↺</button>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              <button onClick={doBuy} disabled={inTrade} style={{ flex: 1, background: inTrade ? "#333" : "#22ff00", color: "black", border: "none", padding: 18, borderRadius: 8, fontWeight: "bold", fontSize: 20 }}>BUY<br />KES {Number(tradeAmt || 0).toFixed(2)}</button>
              <button onClick={doSell} disabled={!inTrade} style={{ flex: 1, background: !inTrade ? "#333" : "#ff0000", color: "white", border: "none", padding: 18, borderRadius: 8, fontWeight: "bold", fontSize: 20 }}>SELL</button>
            </div>
            <p style={{ textAlign: "center", fontSize: 12, color: "#aaa" }}>Buy when chart is low, Sell when it goes GREEN up. If it goes RED, wait or you lose.</p>
          </div>
          <div style={{ background: "#052e16", borderRadius: 12, padding: 12, marginTop: 12, textAlign: "center" }}><b>💬 Chat</b><p style={{ fontSize: 12, color: "#aaa" }}>testuser: How is this game played?</p></div>
        </div>
      )}

      {tab === "home" && (
        <div>
          <div onClick={() => setTab("aviator")} style={{ background: "#e11d48", padding: 20, borderRadius: 14, marginTop: 10 }}><h2>Aviator</h2><p>Tap</p></div>
          <div onClick={() => setTab("spin")} style={{ background: "#eab308", color: "black", padding: 20, borderRadius: 14, marginTop: 10 }}><h2>Spin Wheel 100x</h2><p>Tap</p></div>
          <div onClick={() => setTab("trade")} style={{ background: "#22c55e", color: "black", padding: 20, borderRadius: 14, marginTop: 10 }}><h2>Buy Sell 254 - Trade</h2><p>Tap</p></div>
          <div onClick={() => setTab("wallet")} style={{ background: "#16a34a", padding: 20, borderRadius: 14, marginTop: 10 }}><h2>Wallet</h2><p>Tap</p></div>
        </div>
      )}
      {tab === "aviator" && (
        <div>
          <div style={{ display: "flex", gap: 14, overflowX: "auto", padding: "8px 4px", fontWeight: "bold" }}>
            {pastCrashes.map((c, i) => (<span key={i} style={{ color: c < 2 ? "#38bdf8" : c < 10 ? "#c084fc" : "#f472b6" }}>{c.toFixed(2)}x</span>))}
          </div>
          <div style={{ background: "#000", borderRadius: 16, padding: 10, textAlign: "center" }}>
            <div style={{ background: "#b45309", padding: 6, fontWeight: "bold" }}>FUN MODE</div>
            {waiting ? <div><div style={{ fontSize: 28, fontWeight: "bold", marginTop: 20 }}>Waiting for next round</div><div style={{ fontSize: 48, color: "#facc15" }}>{countdown}s</div></div>
            : <div><div style={{ fontSize: 50 }}>✈️</div><div style={{ fontSize: 60, fontWeight: "bold" }}>{multiplier.toFixed(2)}x</div></div>}
          </div>
          <div style={{ background: "#1a1a1a", borderRadius: 14, padding: 12, marginTop: 12 }}>
            <input value={bet1} onChange={(e) => setBet1(e.target.value)} type="number" style={{ width: "100%", padding: 12, borderRadius: 8, border: "none", marginBottom: 8 }} />
            {!placed1 ? <button onClick={placeBet1} style={{ width: "100%", padding: 14, background: "#22c55e", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>Bet {bet1} KES</button>
            : <button onClick={cashOut1} style={{ width: "100%", padding: 14, background: "#f59e0b", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>Cash Out {(Number(bet1) * multiplier).toFixed(2)}</button>}
          </div>
          <div style={{ background: "#1a1a1a", borderRadius: 14, padding: 12, marginTop: 12 }}>
            <input value={bet2} onChange={(e) => setBet2(e.target.value)} type="number" style={{ width: "100%", padding: 12, borderRadius: 8, border: "none", marginBottom: 8 }} />
            {!placed2 ? <button onClick={placeBet2} style={{ width: "100%", padding: 14, background: "#22c55e", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>Bet {bet2} KES</button>
            : <button onClick={cashOut2} style={{ width: "100%", padding: 14, background: "#f59e0b", color: "white", border: "none", borderRadius: 8, fontWeight: "bold" }}>Cash Out {(Number(bet2) * multiplier).toFixed(2)}</button>}
          </div>
        </div>
      )}
      {tab === "spin" && (
        <div style={{ background: "#1e1e2e", padding: 20, borderRadius: 12, marginTop: 12, textAlign: "center" }}>
          <div style={{ fontSize: 28, fontWeight: "bold" }}>SPIN WHEEL</div>
          <div style={{ position: "relative", width: 260, height: 260, margin: "16px auto" }}>
            <div style={{ position: "absolute", top: -8, left: "50%", transform: "translateX(-50%)", fontSize: 30 }}>▼</div>
            <div style={{ width: 260, height: 260, borderRadius: "50%", border: "6px solid gold", background: "conic-gradient(#ef4444 0 45deg, #ec4899 45deg 90deg, #f59e0b 90deg 135deg, #3b82f6 135deg 180deg, #22c55e 180deg 225deg, #a855f7 225deg 270deg, #eab308 270deg 315deg, #ef4444 315deg 360deg)", transform: "rotate(" + rotation + "deg)", transition: spinning ? "transform 3s cubic-bezier(0.1, 0.8, 0.1, 1)" : "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ background: "white", color: "black", width: 90, height: 90, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>0 / 1 / 10<br />30 / 100x</div>
            </div>
          </div>
          <input value={spinStake} onChange={(e) => setSpinStake(e.target.value)} type="number" style={{ width: "100%", padding: 12, borderRadius: 8, border: "none", margin: "8px 0" }} />
          <button onClick={spinWheel} disabled={spinning} style={{ width: "100%", padding: 16, background: "#eab308", border: "none", borderRadius: 8, fontWeight: "bold" }}>{spinning ? "SPINNING..." : "SPIN NOW"}</button>
          {spinResult && <p>{spinResult}</p>}
        </div>
      )}
      {tab === "wallet" && (
        <div style={{ background: "#1e1e2e", padding: 16, borderRadius: 12, marginTop: 12 }}>
          <h3>Wallet</h3>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0712345678" style={{ width: "100%", padding: 12, margin: "6px 0", borderRadius: 8, border: "none" }} />
          <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Deposit" type="number" style={{ width: "100%", padding: 12, margin: "6px 0", borderRadius: 8, border: "none" }} />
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
          {history.length === 0 && <p>No bets yet.</p>}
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
