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
      setMsg("Check your phone! Enter M-PESA PIN to complete.");
    } else {
      setMsg(data.errorMessage || data.ResponseDescription || "STK failed. Try again.");
    }
  } catch {
    setMsg("Network error. Try again.");
  }
  setLoading(false);
};
