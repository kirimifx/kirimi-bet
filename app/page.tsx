"use client";
import { useState, useEffect, useRef } from "react";

export default function App() {
  const [screen, setScreen] = useState("home");
  const [balance, setBalance] = useState(1000);
  const [bet, setBet] = useState(10);
  const [winMsg, setWinMsg] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [spinDeg, setSpinDeg] = useState(0);
  const [spinResult, setSpinResult] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [showDeposit, setShowDeposit] = useState(false);
  // AVIATOR
  const [aviRunning, setAviRunning] = useState(false);
  const [aviMult, setAviMult] = useState(1.0);
  const [aviCashed, setAviCashed] = useState(false);
  const [aviCrashed, setAviCrashed] = useState(false);
  const [aviBet, setAviBet] = useState(10);
  const [aviHistory, setAviHistory] = useState<number[]>([2.45, 1.32, 5.67, 1.08, 3.21]);
  // SLOTS
  const [slots, setSlots] = useState(["🍒","🍋","⭐"]);
  const [slotSpinning, setSlotSpinning] = useState(false);
  // DICE
  const [dice, setDice] = useState(6);
  const [diceRolling, setDiceRolling] = useState(false);
  const [dicePick, setDicePick] = useState("Over 7");
  const aviRef = useRef<any>(null);

  const addWin = (amt: number, label: string) => {
    setBalance((b) => +(b + amt).toFixed(2));
    setHistory((h) => [`${label} • ${amt >= 0 ? "+" : ""}$${amt.toFixed(2)}`, ...h].slice(0, 8));
  };

  // --- SPIN WIN ---
  const spin = () => {
    if (spinning) return; if (bet > balance) return alert("Not enough balance");
    setSpinning(true); setWinMsg(""); setBalance((b) => b - bet);
    const prizes = [0, 5, 10, 0, 20, 0, 50, 0, 100, 0, 2, 0];
    const pick = prizes[Math.floor(Math.random() * prizes.length)];
    const newDeg = spinDeg + 1440 + Math.floor(Math.random() * 360);
    setSpinDeg(newDeg);
    setTimeout(() => {
      setSpinning(false); setSpinResult(pick === 0 ? "No Win - Try Again" : `WIN $${pick}!`);
      if (pick > 0) { addWin(pick, `SPIN WIN $${pick}`); setWinMsg(`🎉 YOU WON $${pick}!`); } else { setWinMsg("😢 No win - spin again"); addWin(0, `SPIN - No Win -$${bet}`); }
    }, 3000);
  };

  // --- AVIATOR ---
  const startAvi = () => {
    if (aviRunning) return; if (aviBet > balance) return alert("Not enough balance");
    setBalance((b) => b - aviBet); setAviRunning(true); setAviCashed(false); setAviCrashed(false); setAviMult(1.0); setWinMsg("");
    const crashAt = 1 + Math.random() * 6;
    let m = 1.0;
    aviRef.current = setInterval(() => {
      m += 0.05 + m * 0.02; setAviMult(+m.toFixed(2));
      if (m >= crashAt) { clearInterval(aviRef.current); setAviCrashed(true); setAviRunning(false); setAviHistory((h) => [+m.toFixed(2), ...h].slice(0, 5)); setWinMsg(`💥 CRASHED at ${m.toFixed(2)}x - Lost $${aviBet}`); }
    }, 100);
  };
  const cashOut = () => {
    if (!aviRunning || aviCashed) return;
    clearInterval(aviRef.current); setAviCashed(true); setAviRunning(false);
    const win = +(aviBet * aviMult).toFixed(2); addWin(win, `AVIATOR Cashout ${aviMult.toFixed(2)}x`);
    setWinMsg(`✅ Cashed out ${aviMult.toFixed(2)}x • Won $${win}`); setAviHistory((h) => [aviMult, ...h].slice(0, 5));
  };

  // --- SLOTS ---
  const spinSlots = () => {
    if (slotSpinning) return; if (bet > balance) return alert("Not enough balance");
    setSlotSpinning(true); setBalance((b) => b - bet);
    const syms = ["🍒","🍋","⭐","💎","🔔","7️⃣","🍇"];
    let i = 0; const id = setInterval(() => { setSlots([syms[Math.floor(Math.random()*syms.length)], syms[Math.floor(Math.random()*syms.length)], syms[Math.floor(Math.random()*syms.length)]); i++; if (i > 12) { clearInterval(id); setSlotSpinning(false);
      const final = [syms[Math.floor(Math.random()*syms.length)], syms[Math.floor(Math.random()*syms.length)], syms[Math.floor(Math.random()*syms.length)]];
      setSlots(final);
      if (final[0] === final[1] && final[1] === final[2]) { const w = bet * 10; addWin(w, `SLOTS JACKPOT ${final.join("")}`); setWinMsg(`🎰 JACKPOT! ${final.join("")} • Won $${w}`); }
      else if (final[0] === final[1] || final[1] === final[2] || final[0] === final[2]) { const w = bet * 2; addWin(w, `SLOTS Pair ${final.join("")}`); setWinMsg(`🎰 Pair! ${final.join("")} • Won $${w}`); }
      else setWinMsg(`🎰 ${final.join("")} - No win`);
    } }, 100);
  };

  // --- DICE ---
  const rollDice = () => {
    if (diceRolling) return; if (bet > balance) return alert("Not enough balance");
    setDiceRolling(true); setBalance((b) => b - bet);
    let i = 0; const id = setInterval(() => { setDice(Math.floor(Math.random()*6)+1); i++; if (i > 8) { clearInterval(id); setDiceRolling(false);
      const d1 = Math.floor(Math.random()*6)+1; const d2 = Math.floor(Math.random()*6)+1; const total = d1 + d2; setDice(total);
      let win = false; if (dicePick === "Over 7") win = total > 7; if (dicePick === "Under 7") win = total < 7; if (dicePick === "Exactly 7") win = total === 7;
      if (win) { const w = dicePick === "Exactly 7" ? bet * 4 : bet * 2; addWin(w, `DICE ${total} ${dicePick}`); setWinMsg(`🎲 Dice ${total} • ${dicePick} • Won $${w}`); } else setWinMsg(`🎲 Dice ${total} • ${dicePick} • Lost`);
    } }, 100);
  };

  const doDeposit = () => { const a = parseFloat(amount); if (!a || a <= 0) return alert("Enter amount"); if (!phone) return alert("Enter M-Pesa number"); setBalance((b) => b + a); alert(`Demo Deposit $${a} from ${phone}`); setShowDeposit(false); setAmount(""); setPhone(""); };

  const NAVS = [["home","🏠 Home"],["spin","🎡 Spin Win"],["aviator","✈️ Aviator"],["casino","🎰 Casino"],["wallet","💰 Wallet"],["account","👤 Account"]];
  const AppShell = ({ children, title }: any) => (
    <div className="bg-[#0B0F1A] text-white w-full flex flex-col" style={{ minHeight: "100dvh", height: "100dvh", width: "100vw", maxWidth: "100vw", overflow: "hidden" }}>
      <style>{`html,body{margin:0 !important;padding:0 !important;background:#0B0F1A !important;width:100vw !important;max-width:100vw !important;overflow-x:hidden !important;} *,*::before,*::after{box-sizing:border-box !important;max-width:100vw !important;} .no-scrollbar::-webkit-scrollbar{display:none} .no-scrollbar{scrollbar-width:none}`}</style>
      <div className="bg-[#111827] px-4 pt-[max(10px,env(safe-area-inset-top))] pb-2 shrink-0 border-b border-white/10 z-20 w-full">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2"><div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-red-500 text-black font-black flex items-center justify-center text-lg shrink-0">K</div><div><p className="font-black text-[16px] leading-none tracking-tight">KIRIMI <span className="text-amber-400">BET</span></p><p className="text-[10px] text-slate-400 font-semibold mt-0.5">{title} • DEMO</p></div></div>
          <div className="flex items-center gap-2 shrink-0"><div className="text-right"><p className="text-[9px] text-slate-400 font-semibold">Balance</p><p className="text-[16px] font-black leading-none text-amber-400">${balance.toFixed(2)}</p></div><button onClick={() => setShowDeposit(true)} className="bg-amber-400 text-black px-3.5 py-2 rounded-full text-xs font-black active:scale-95">+ Deposit</button></div>
        </div>
        <div className="flex gap-2 mt-2.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 w-full" style={{ WebkitOverflowScrolling: "touch" }}>
          {NAVS.map(([s,l]:any) => <button key={s} onClick={() => setScreen(s)} className={`shrink-0 px-4 py-2.5 rounded-full text-[13px] font-bold whitespace-nowrap active:scale-95 ${screen===s ? "bg-amber-400 text-black shadow" : "bg-white/10 text-slate-300"}`}>{l}</button>)}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pt-3 pb-4 w-full" style={{ WebkitOverflowScrolling: "touch" }}>{children}</div>
    </div>
  );
  const Card = ({ children }: any) => <div className="bg-white/5 border border-white/10 rounded-[20px] p-4 w-full">{children}</div>;
  const BetPicker = ({ v, setV }: any) => (
    <div>
      <p className="text-sm font-bold mt-3">Bet Amount</p>
      <div className="flex items-center gap-2 mt-2"><button onClick={() => setV(Math.max(1, v-5))} className="w-12 h-12 rounded-full bg-white/10 text-2xl font-black shrink-0 active:scale-90">−</button><div className="flex-1 bg-black/40 rounded-full py-3.5 text-center"><p className="text-[20px] font-black leading-none">${v.toFixed(2)}</p></div><button onClick={() => setV(v+5)} className="w-12 h-12 rounded-full bg-amber-400 text-black text-2xl font-black shrink-0 active:scale-90">+</button></div>
      <div className="flex flex-wrap gap-1.5 mt-2">{[5,10,20,50,100].map((s) => <button key={s} onClick={() => setV(s)} className={`flex-1 min-w-[52px] py-2.5 rounded-full font-bold text-xs active:scale-95 ${v===s ? "bg-white text-black" : "bg-white/10"}`}>${s}</button>)}</div>
    </div>
  );

  if (screen === "home") return (
    <AppShell title="Home">
      <div className="bg-gradient-to-br from-amber-400/20 to-red-500/20 border border-amber-400/20 rounded-[24px] p-4 w-full">
        <p className="text-[11px] tracking-widest text-amber-300 font-bold">KIRIMI BET • SPIN • CASINO • AVIATOR</p>
        <h1 className="text-[28px] leading-[1.05] font-black mt-1">Spin. Bet.<br />Win Big.</h1>
        <p className="text-sm text-slate-300 mt-2">Spin Win wheel, Aviator crash, Slots & Dice — all in one app. Demo balance ${balance.toFixed(2)}.</p>
        <div className="flex gap-2 mt-3"><button onClick={() => setScreen("spin")} className="flex-1 bg-amber-400 text-black py-3.5 rounded-full font-black text-sm active:scale-95">🎡 Spin Win</button><button onClick={() => setScreen("aviator")} className="flex-1 bg-white/10 py-3.5 rounded-full font-bold text-sm active:scale-95">✈️ Aviator</button></div>
        {winMsg && <p className="text-center font-bold mt-3 bg-black/30 p-3 rounded-2xl text-sm">{winMsg}</p>}
      </div>
      <h2 className="text-[15px] font-bold mt-4 mb-2 px-1">Games</h2>
      <div className="grid grid-cols-2 gap-3 w-full">
        {[["spin","🎡","Spin Win","Spin wheel, win up to $100"],["aviator","✈️","Aviator","Cash out before crash"],["casino","🎰","Casino","Slots + Dice"],["wallet","💰","Wallet","Deposit via M-Pesa"]].map(([s,ic,t,d]:any) => (
          <button key={s} onClick={() => setScreen(s)} className="bg-white/5 border border-white/10 rounded-[20px] p-4 text-left active:scale-[0.98] w-full"><div className="text-[26px]">{ic}</div><p className="font-bold mt-2 text-[15px]">{t}</p><p className="text-xs text-slate-400 mt-0.5">{d}</p><p className="text-xs font-bold text-amber-400 mt-2">Play →</p></button>
        ))}
      </div>
      <div className="mt-3"><Card><p className="font-bold text-sm">Recent Wins</p>{history.length === 0 ? <p className="text-xs text-slate-400 mt-2">No bets yet — go play!</p> : <div className="space-y-1.5 mt-2">{history.map((h,i) => <p key={i} className="text-xs font-semibold bg-black/20 p-3 rounded-2xl">{h}</p>)}</div>}</Card></div>
      <p className="text-[11px] text-slate-500 text-center mt-4 leading-relaxed pb-2">18+ • Play responsibly. Demo only — no real money. Gambling can be addictive.</p>
    </AppShell>
  );

  if (screen === "spin") return (
    <AppShell title="Spin Win">
      <Card>
        <p className="text-center text-xs font-bold text-slate-400">SPIN WIN • Balance ${balance.toFixed(2)}</p>
        <div className="flex justify-center my-4"><div className="relative w-[220px] h-[220px] rounded-full border-4 border-amber-400 overflow-hidden shrink-0" style={{ transform: `rotate(${spinDeg}deg)`, transition: spinning ? "transform 3s cubic-bezier(0.15,0.9,0.25,1)" : "none", background: "conic-gradient(#FF444F 0 30deg, #FFD166 30deg 60deg, #00A86B 60deg 90deg, #0F4C6B 90deg 120deg, #7C3AED 120deg 150deg, #FF444F 150deg 180deg, #FFD166 180deg 210deg, #00A86B 210deg 230deg, #0F4C6B 230deg 260deg, #7C3AED 260deg 290deg, #FF444F 290deg 320deg, #FFD166 320deg 360deg)" }}><div className="absolute inset-0 flex items-center justify-center"><p className="text-[28px] font-black text-white drop-shadow">🎡</p></div></div></div>
        <p className="text-center text-[10px] text-slate-400">▼ Pointer</p>
        <p className="text-center font-black text-lg mt-1">{spinResult || "Spin to win up to $100"}</p>
        {winMsg && <p className="text-center font-bold mt-2 bg-amber-400/15 text-amber-300 p-3 rounded-2xl text-sm">{winMsg}</p>}
        <BetPicker v={bet} setV={setBet} />
        <button onClick={spin} disabled={spinning} className={`w-full py-4 rounded-full font-black mt-3 text-sm active:scale-95 ${spinning ? "bg-slate-600" : "bg-amber-400 text-black"}`}>{spinning ? "🎡 SPINNING..." : `🎡 SPIN • $${bet}`}</button>
      </Card>
    </AppShell>
  );

  if (screen === "aviator") return (
    <AppShell title="Aviator">
      <Card>
        <div className="flex justify-between"><p className="text-xs font-bold text-slate-400">AVIATOR • Crash History</p><p className="text-xs font-bold">{aviHistory.map((n) => `${n.toFixed(2)}x`).join(" • ")}</p></div>
        <div className="bg-black/40 rounded-[20px] h-[180px] mt-3 flex items-center justify-center relative overflow-hidden">
          {aviCrashed ? <p className="text-[42px]">💥</p> : <p className="text-[52px]" style={{ transform: `translateY(${-Math.min(50, (aviMult-1)*20)}px)` }}>✈️</p>}
          <p className={`absolute bottom-3 font-black text-[32px] ${aviCrashed ? "text-red-400" : aviCashed ? "text-emerald-400" : "text-amber-400"}`}>{aviMult.toFixed(2)}x</p>
          <p className="absolute top-3 left-3 text-xs font-bold">{aviRunning ? "FLYING..." : aviCrashed ? "CRASHED" : aviCashed ? "CASHED OUT" : "READY"}</p>
        </div>
        {winMsg && <p className="text-center font-bold mt-3 bg-black/30 p-3 rounded-2xl text-sm">{winMsg}</p>}
        <p className="text-sm font-bold mt-3">Aviator Bet</p>
        <div className="flex items-center gap-2 mt-2"><button onClick={() => setAviBet(Math.max(1, aviBet-5))} className="w-12 h-12 rounded-full bg-white/10 text-2xl font-black shrink-0">−</button><div className="flex-1 bg-black/40 rounded-full py-3.5 text-center"><p className="text-[20px] font-black leading-none">${aviBet}</p></div><button onClick={() => setAviBet(aviBet+5)} className="w-12 h-12 rounded-full bg-amber-400 text-black text-2xl font-black shrink-0">+</button></div>
        <div className="flex gap-2 mt-3">
          {!aviRunning ? <button onClick={startAvi} className="flex-1 bg-red-500 py-4 rounded-full font-black text-sm active:scale-95">✈️ FLY • ${aviBet}</button> : <button onClick={cashOut} className="flex-1 bg-emerald-500 py-4 rounded-full font-black text-sm active:scale-95">💰 CASH OUT • ${(aviBet * aviMult).toFixed(2)} ({aviMult.toFixed(2)}x)</button>}
        </div>
        <p className="text-[11px] text-slate-400 text-center mt-2">Cash out before it crashes! Higher multiplier = bigger win, bigger risk.</p>
      </Card>
    </AppShell>
  );

  if (screen === "casino") return (
    <AppShell title="Casino">
      <Card>
        <p className="font-black text-lg">🎰 Slots</p>
        <div className="flex justify-center gap-2 mt-3"><div className="bg-black/50 rounded-2xl w-[80px] h-[80px] flex items-center justify-center text-[42px]">{slots[0]}</div><div className="bg-black/50 rounded-2xl w-[80px] h-[80px] flex items-center justify-center text-[42px]">{slots[1]}</div><div className="bg-black/50 rounded-2xl w-[80px] h-[80px] flex items-center justify-center text-[42px]">{slots[2]}</div></div>
        {winMsg && <p className="text-center font-bold mt-3 bg-black/30 p-3 rounded-2xl text-sm">{winMsg}</p>}
        <BetPicker v={bet} setV={setBet} />
        <button onClick={spinSlots} disabled={slotSpinning} className={`w-full py-4 rounded-full font-black mt-3 text-sm active:scale-95 ${slotSpinning ? "bg-slate-600" : "bg-amber-400 text-black"}`}>{slotSpinning ? "🎰 SPINNING..." : `🎰 SPIN SLOTS • $${bet}`}</button>
        <p className="text-[11px] text-slate-400 text-center mt-2">3 of a kind = 10x • Pair = 2x</p>
      </Card>
      <div className="mt-3"><Card>
        <p className="font-black text-lg">🎲 Dice — Over / Under 7</p>
        <p className="text-center text-[64px] my-2">{diceRolling ? "🎲" : ["","⚀","⚁","⚂","⚃","⚄","⚅"][Math.min(6, Math.max(1, dice))] || "🎲"}</p>
        <p className="text-center font-bold">Total: {dice}</p>
        <div className="flex gap-2 mt-3">{["Over 7","Exactly 7","Under 7"].map((p) => <button key={p} onClick={() => setDicePick(p)} className={`flex-1 py-3 rounded-full font-bold text-xs active:scale-95 ${dicePick===p ? "bg-amber-400 text-black" : "bg-white/10"}`}>{p}</button>)}</div>
        <button onClick={rollDice} disabled={diceRolling} className={`w-full py-4 rounded-full font-black mt-3 text-sm active:scale-95 ${diceRolling ? "bg-slate-600" : "bg-red-500 text-white"}`}>{diceRolling ? "🎲 ROLLING..." : `🎲 ROLL • $${bet} • ${dicePick}`}</button>
        <p className="text-[11px] text-slate-400 text-center mt-2">Over/Under = 2x • Exactly 7 = 4x</p>
      </Card></div>
    </AppShell>
  );

  if (screen === "wallet") return (
    <AppShell title="Wallet">
      <Card>
        <p className="text-xs font-bold text-slate-400">BALANCE • DEMO</p>
        <p className="text-[38px] font-black leading-none mt-1 text-amber-400">${balance.toFixed(2)}</p>
        <div className="flex gap-2 mt-4"><button onClick={() => setShowDeposit(true)} className="flex-1 bg-amber-400 text-black py-4 rounded-full font-black text-sm active:scale-95">+ Deposit</button><button onClick={() => { if (balance < 10) return alert("Min withdraw $10"); setBalance((b) => b-10); alert("Demo Withdraw $10"); }} className="flex-1 bg-white/10 py-4 rounded-full font-bold text-sm active:scale-95">− Withdraw $10</button></div>
      </Card>
      <div className="mt-3"><Card><p className="font-bold text-sm">History</p>{history.length === 0 ? <p className="text-xs text-slate-400 mt-2">No bets yet.</p> : <div className="space-y-1.5 mt-2">{history.map((h,i) => <p key={i} className="text-xs font-semibold bg-black/20 p-3 rounded-2xl">{h}</p>)}</div>}</Card></div>
    </AppShell>
  );

  return (
    <AppShell title="Account">
      <Card>
        <div className="flex items-center gap-3"><div className="w-14 h-14 rounded-full bg-amber-400 text-black font-black flex items-center justify-center text-2xl">K</div><div><p className="font-black text-lg leading-none">Kirimi Player</p><p className="text-xs text-slate-400 mt-1">Demo Account • 18+</p></div></div>
        <p className="text-sm mt-4">Balance: <b className="text-amber-400">${balance.toFixed(2)}</b></p>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">This is a demo betting app. No real money. Play responsibly. If gambling affects you, take a break.</p>
        <button onClick={() => setScreen("home")} className="w-full bg-amber-400 text-black py-4 rounded-full font-black mt-4 text-sm active:scale-95">Back to Games →</button>
      </Card>
      {showDeposit && <div className="fixed inset-0 bg-black/70 flex items-end justify-center z-50 p-4"><div className="bg-[#1A2233] w-full rounded-[24px] p-5 border border-white/10"><h3 className="text-lg font-black">Deposit — Demo</h3><input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" placeholder="Amount USD" className="bg-white/10 rounded-2xl p-4 mt-4 w-full outline-none" /><input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="M-Pesa Number" className="bg-white/10 rounded-2xl p-4 mt-3 w-full outline-none" /><button onClick={doDeposit} className="w-full bg-amber-400 text-black py-4 rounded-full font-black mt-4 text-sm">Confirm Deposit</button><button onClick={() => setShowDeposit(false)} className="w-full py-3 font-semibold mt-1 text-slate-300">Close</button></div></div>}
    </AppShell>
  );
}
