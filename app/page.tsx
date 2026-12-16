"use client";
import { useState, useEffect, useRef } from "react";

type Hist = { id: number; text: string; amount: number };
type Tab = "home" | "aviator" | "spin" | "wallet" | "history";

const SEGMENTS =;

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
    if (b) {
      setBalance(Number(b));
      balanceRef.current = Number(b);
    }
    if (h) {
      setHouse(Number(h));
      houseRef.current = Number(h);
    }
    if (hist) setHistory(JSON.parse(hist));
  }, []);

  useEffect(() => {
    if (!waiting) return;
    if (countdown <= 0) {
      startRound();
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [waiting, countdown]);

  const updateBalance = (n: number) => {
    const r = Math.round(n * 100) / 100;
    balanceRef.current = r;
    setBalance(r);
    localStorage.setItem("kirimi_balance", String(r));
  };

  const updateHouse = (n: number) => {
    const r = Math.round(n * 100) / 100;
    houseRef.current = r;
    setHouse(r);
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
    if (!phone || !amount) {
      setMsg("Enter phone and amount");
      return;
    }
    setLoading(true);
    setMsg("Sending STK push...");
    try {
      const res = await fetch("/api/mpesa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, amount: Number(amount) }),
      });
      const data = await res.json();
      if (data.ResponseCode === "0") {
        updateBalance(balanceRef.current + Number(amount));
        addHistory("Deposit via M-PESA", Number(amount));
        setMsg("Check phone! Enter M-PESA PIN.");
      } else {
        setMsg(data.errorMessage || "STK failed");
      }
    } catch {
      setMsg("Network error");
    }
    setLoading(false);
  };

  const startRound = () => {
    const crash = 1 + Math.random() * 9;
    crashRef.current = crash;
    multRef.current = 1.0;
    setMultiplier(1.0);
    setWaiting(false);
    setFlying(true);

    timer.current = setInterval(() => {
      const next = multRef.current + 0.02;
      multRef.current = next;
      setMultiplier(next);

      if (next >= crash) {
        clearInterval(timer.current);
        setFlying(false);
        setPastCrashes((p) => [Number(crash.toFixed(2)), ...p].slice(0, 7));

        if (bet1Ref.current > 0) {
          addHistory("Aviator Crash - Lost Bet 1", -bet1Ref.current);
        }
        if (bet2Ref.current > 0) {
          addHistory("Aviator Crash - Lost Bet 2", -bet2Ref.current);
        }

        bet1Ref.current = 0;
        bet2Ref.current = 0;
        setPlaced1(false);
        setPlaced2(false);
        setMsg("CRASHED at " + crash.toFixed(2) + "x!");

        setTimeout(() => {
          setWaiting(true);
          setCountdown(5);
          setMsg("Next round in 5s - Place your bets!");
        }, 2000);
      }
    }, 50);
  };

  const placeBet1 = () => {
    const b = Number(bet1);
    if (!b || b > balanceRef.current) {
      setMsg("Low balance for Bet 1");
      return;
    }
    updateBalance(balanceRef.current - b);
    updateHouse(houseRef.current + b);
    bet1Ref.current = b;
    setPlaced1(true);
    setMsg("Bet 1 placed: KES " + b + " - Waiting to cash out");
  };

  const placeBet2 = () => {
    const b = Number(bet2);
    if (!b || b > balanceRef.current) {
      setMsg("Low balance for Bet 2");
      return;
    }
    updateBalance(balanceRef.current - b);
    updateHouse(houseRef.current + b);
    bet2Ref.current = b;
    setPlaced2(true);
    setMsg("Bet 2 placed: KES " + b);
  };

  const cashOut1 = () => {
    if (!flying || !placed1) return;
    const win = Math.round(bet1Ref.current * multRef.current * 100) / 100;
    updateBalance(balanceRef.current + win);
    updateHouse(houseRef.current - (win - bet1Ref.current));
    addHistory("Aviator Cash Out Bet 1 @ " + multRef.current.toFixed(2) + "x", win);
    setMsg("Bet 1 Cashed Out @ " + multRef.current.toFixed(2) + "x! Won KES " + win);
    bet1Ref.current = 0;
    setPlaced1(false);
  };

  const cashOut2 = () => {
    if (!flying || !placed2) return;
    const win = Math.round(bet2Ref.current * multRef.current * 100) / 100;
    updateBalance(balanceRef.current + win);
    updateHouse(houseRef.current - (win - bet2Ref.current));
    addHistory("Aviator Cash Out Bet 2 @ " + multRef.current.toFixed(2) + "x", win);
    setMsg("Bet 2 Cashed Out @ " + multRef.current.toFixed(2) + "x! Won KES " + win);
    bet2Ref.current = 0;
    setPlaced2(false);
  };

  const spinWheel = () => {
    const stake = Number(spinStake);
    if (!stake || stake > balanceRef.current) {
      setMsg("Invalid stake or low balance");
      return;
    }
    updateBalance(balanceRef.current - stake);
    updateHouse(houseRef.current + stake);
    setSpinning(true);
    setSpinResult("");
    setMsg("");

    const weighted =;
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
    if (!w || w > balanceRef.current) {
      setMsg("Invalid withdraw");
      return;
    }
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
          <div style={{ display: "flex", gap: 14, overflowX: "auto", padding: "8px 4px", fontWeight: "bold" }}>
            {pastCrashes.map((c, i) => (
              <span key={i} style={{ color: c < 2 ? "#38bdf8" : c < 10 ? "#c084fc" : "#f472b6" }}>
                {c.toFixed(2)}x
              </span>
