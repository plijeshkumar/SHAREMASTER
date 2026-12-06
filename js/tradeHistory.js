/**
 * SharePulse - Trade History
 * Past purchases and sales of a share, added one by one with a date.
 * Works out what is still held, the average cost and the profit so far
 * (first-in-first-out: each sale is matched against the oldest shares bought).
 */
const TradeHistory = (function () {
  let symbol = null;
  let currency = "INR";
  let price = null;
  let trades = [];
  let loadSeq = 0;
  let bound = false;

  /**
   * FIFO calculation. Returns totals plus, for every sale, the profit it made.
   * A sale bigger than the shares held at that date is flagged (oversoldQty); the extra is ignored.
   */
  function compute(list, livePrice) {
    const sorted = [...list].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id));
    const lots = []; // {price, qty} still held, oldest first
    const sellProfit = {}; // trade id -> {profit, pct, matchedQty}
    let realised = 0, boughtQty = 0, soldQty = 0, boughtValue = 0, soldValue = 0, oversoldQty = 0;

    sorted.forEach(t => {
      if (t.side === "buy") {
        lots.push({ price: t.price, qty: t.quantity });
        boughtQty += t.quantity;
        boughtValue += t.price * t.quantity;
        return;
      }
      soldQty += t.quantity;
      soldValue += t.price * t.quantity;
      let left = t.quantity, profit = 0, cost = 0, matched = 0;
      while (left > 1e-9 && lots.length) {
        const lot = lots[0];
        const q = Math.min(left, lot.qty);
        profit += (t.price - lot.price) * q;
        cost += lot.price * q;
        matched += q;
        lot.qty -= q;
        left -= q;
        if (lot.qty <= 1e-9) lots.shift();
      }
      if (left > 1e-9) oversoldQty += left;
      realised += profit;
      sellProfit[t.id] = { profit, pct: cost > 0 ? (profit / cost) * 100 : null, matchedQty: matched };
    });

    const heldQty = lots.reduce((s, l) => s + l.qty, 0);
    const heldCost = lots.reduce((s, l) => s + l.qty * l.price, 0);
    const avgCost = heldQty > 1e-9 ? heldCost / heldQty : null;
    const hasPrice = typeof livePrice === "number" && isFinite(livePrice);
    const unrealised = hasPrice && avgCost != null ? (livePrice - avgCost) * heldQty : null;
    return {
      heldQty: heldQty > 1e-9 ? heldQty : 0, heldCost, avgCost,
      realised, unrealised,
      unrealisedPct: unrealised != null && heldCost > 0 ? (unrealised / heldCost) * 100 : null,
      boughtQty, soldQty, boughtValue, soldValue, oversoldQty, sellProfit
    };
  }

  // ---------- rendering (browser only) ----------
  const $ = (id) => document.getElementById(id);
  const money = (v) => Fmt.money(v, currency);
  const qtyFmt = (q) => Number(q).toLocaleString("en-IN", { maximumFractionDigits: 4 });
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const dateFmt = (iso) => {
    const d = new Date(iso + "T00:00:00Z");
    return isNaN(d) ? iso : d.toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
  };
  const signed = (v) => `${v >= 0 ? "+" : "−"}${money(Math.abs(v))}`;

  function setMsg(text, isError) {
    const el = $("thMsg");
    if (!el) return;
    el.textContent = text || "";
    el.className = `th-msg${isError ? " th-msg-error" : ""}`;
  }

  function renderSummary() {
    const box = $("thSummary");
    if (!box) return;
    if (!trades.length) {
      box.innerHTML = `<div class="tp-empty">No history yet. Add your first purchase above: date, price and quantity.</div>`;
      return;
    }
    const r = compute(trades, price);
    const tile = (label, value, sub, cls) =>
      `<div class="th-tile"><span class="th-tile-label">${label}</span><strong class="${cls || ""}">${value}</strong>${sub ? `<span class="th-tile-sub">${sub}</span>` : ""}</div>`;
    const tiles = [
      tile("Shares held now", qtyFmt(r.heldQty), `Bought ${qtyFmt(r.boughtQty)} · Sold ${qtyFmt(r.soldQty)}`),
      tile("Average cost", r.avgCost != null ? money(r.avgCost) : Fmt.DASH, r.avgCost != null ? `Invested ${money(r.heldCost)}` : "Nothing held"),
      tile("Profit booked (sold)", signed(r.realised), "Before charges and tax", Fmt.signCls(r.realised)),
      tile("Profit on shares held", r.unrealised != null ? signed(r.unrealised) : Fmt.DASH,
        r.unrealised != null ? `${Fmt.pct(r.unrealisedPct)} at ${money(price)}` : (r.heldQty ? "Waiting for live price" : "Nothing held"),
        r.unrealised != null ? Fmt.signCls(r.unrealised) : "")
    ];
    const warn = r.oversoldQty > 0
      ? `<div class="th-warn">⚠️ Your sales are ${qtyFmt(r.oversoldQty)} shares more than the purchases entered before them. Add the missing purchase, or check the dates and quantities.</div>`
      : "";
    const useBtn = r.heldQty > 0
      ? `<button type="button" class="btn btn-outline th-use-btn" id="thUseBtn" title="Copies your average cost and shares held into Purchased Price and Quantity above">Use average cost and quantity in my plan</button>`
      : "";
    box.innerHTML = `<div class="th-tiles">${tiles.join("")}</div>${warn}${useBtn}`;
    const btn = $("thUseBtn");
    if (btn) btn.addEventListener("click", () => {
      const bp = $("tpBuyPrice"), q = $("tpQuantity");
      if (!bp || !q) return;
      bp.value = Number(r.avgCost.toFixed(2));
      q.value = Number(r.heldQty.toFixed(4));
      bp.dispatchEvent(new Event("input", { bubbles: true }));
      setMsg("Copied into your plan. Press Save Plan to keep it.");
      bp.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }

  function renderTable() {
    const wrap = $("thTableWrap");
    if (!wrap) return;
    if (!trades.length) { wrap.innerHTML = ""; return; }
    const r = compute(trades, price);
    // Newest first for reading
    const rows = [...trades].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id)).map(t => {
      const sp = r.sellProfit[t.id];
      const profit = t.side === "sell" && sp && sp.matchedQty > 0
        ? `<span class="${Fmt.signCls(sp.profit)}">${signed(sp.profit)}${sp.pct != null ? ` (${Fmt.pct(sp.pct)})` : ""}</span>`
        : Fmt.DASH;
      return `<tr>
        <td>${Fmt.esc(dateFmt(t.date))}</td>
        <td><span class="th-side th-side-${t.side}">${t.side === "buy" ? "Buy" : "Sell"}</span></td>
        <td class="th-num">${money(t.price)}</td>
        <td class="th-num">${qtyFmt(t.quantity)}</td>
        <td class="th-num">${money(t.price * t.quantity)}</td>
        <td class="th-num">${profit}</td>
        <td class="th-note">${Fmt.esc(t.notes || "")}</td>
        <td><button type="button" class="th-del" data-id="${t.id}" aria-label="Delete this entry" title="Delete this entry">✕</button></td>
      </tr>`;
    }).join("");
    wrap.innerHTML = `<table class="th-table">
      <thead><tr><th>Date</th><th>Type</th><th class="th-num">Price</th><th class="th-num">Qty</th><th class="th-num">Value</th><th class="th-num">Profit on sale</th><th>Note</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table>`;
  }

  function render() {
    const title = $("thSymbol");
    if (title) title.textContent = symbol || "";
    renderSummary();
    renderTable();
  }

  async function api(method, path, body) {
    const res = await fetch(path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
    let data = null;
    try { data = await res.json(); } catch (e) { /* non-JSON error page */ }
    if (!res.ok || !data || !data.success) throw new Error((data && data.message) || `Request failed (${res.status})`);
    return data;
  }

  async function addFromForm() {
    const side = $("thSide").value;
    const date = $("thDate").value;
    const p = parseFloat($("thPrice").value);
    const q = parseFloat($("thQty").value);
    if (!date) return setMsg("Choose the date of the trade.", true);
    if (date > todayISO()) return setMsg("The date cannot be in the future.", true);
    if (!(p > 0)) return setMsg("Enter the price per share.", true);
    if (!(q > 0)) return setMsg("Enter the quantity.", true);
    const forSymbol = symbol;
    const btn = $("thAddBtn");
    btn.disabled = true;
    try {
      const data = await api("POST", `/api/trades/${encodeURIComponent(forSymbol)}`,
        { side, date, price: p, quantity: q, notes: $("thNote").value.trim() });
      if (forSymbol !== symbol) return;
      trades = data.trades;
      $("thPrice").value = ""; $("thQty").value = ""; $("thNote").value = "";
      setMsg(`${side === "buy" ? "Purchase" : "Sale"} added.`);
      render();
    } catch (e) {
      setMsg(e.message, true);
    } finally {
      btn.disabled = false;
    }
  }

  async function remove(id) {
    const t = trades.find(x => x.id === id);
    if (!t) return;
    if (!window.confirm(`Delete this entry?\n${t.side === "buy" ? "Buy" : "Sell"} ${qtyFmt(t.quantity)} at ${money(t.price)} on ${dateFmt(t.date)}`)) return;
    const forSymbol = symbol;
    try {
      const data = await api("DELETE", `/api/trades/${encodeURIComponent(forSymbol)}/${id}`);
      if (forSymbol !== symbol) return;
      trades = data.trades;
      setMsg("Entry deleted.");
      render();
    } catch (e) {
      setMsg(e.message, true);
    }
  }

  function bind() {
    if (bound || !$("thAddBtn")) return;
    bound = true;
    $("thAddBtn").addEventListener("click", addFromForm);
    ["thPrice", "thQty", "thNote"].forEach(id => $(id).addEventListener("keydown", (e) => { if (e.key === "Enter") addFromForm(); }));
    $("thTableWrap").addEventListener("click", (e) => {
      const b = e.target.closest(".th-del");
      if (b) remove(parseInt(b.dataset.id, 10));
    });
  }

  /** Show the history of one share. opts: {currency, price} */
  async function show(sym, opts = {}) {
    if (typeof document === "undefined" || !$("tradeHistory")) return;
    bind();
    currency = opts.currency || "INR";
    price = typeof opts.price === "number" && isFinite(opts.price) ? opts.price : null;
    const changed = sym !== symbol;
    symbol = sym;
    const dateEl = $("thDate");
    dateEl.max = todayISO();
    if (changed || !dateEl.value) dateEl.value = todayISO();
    if (!changed) { render(); return; }
    trades = [];
    setMsg("");
    render();
    const seq = ++loadSeq;
    try {
      const data = await api("GET", `/api/trades/${encodeURIComponent(sym)}`);
      if (seq !== loadSeq) return;
      trades = data.trades;
      render();
    } catch (e) {
      if (seq === loadSeq) setMsg(`Could not load trade history: ${e.message}`, true);
    }
  }

  /** Called when a fresh quote arrives, so "profit on shares held" stays current. */
  function setPrice(p) {
    const next = typeof p === "number" && isFinite(p) ? p : null;
    if (next === price) return;
    price = next;
    if (symbol && typeof document !== "undefined" && $("tradeHistory")) renderSummary();
  }

  return { show, setPrice, compute };
})();

if (typeof module !== "undefined" && module.exports) module.exports = TradeHistory;
