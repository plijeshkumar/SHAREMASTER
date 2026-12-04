/**
 * SharePulse - Trader tool calculations (pure functions, no DOM).
 * Risk/reward, position sizing, average-down, and approximate Indian equity
 * charges & capital-gains tax. All results are approximate.
 */
const TradeTools = (function () {
  const isNum = (v) => typeof v === "number" && isFinite(v);

  // Indian equity charge rates — rates as of Dec 2026 (approximate; verify with your broker)
  const INDIA = {
    ratesAsOf: "Dec 2026",
    txnRate: { NSE: 0.0000307, BSE: 0.0000375 }, // exchange transaction charge (NSE 0.00307% since 1 Mar 2026)
    sebiRate: 10 / 1e7,        // ₹10 per crore
    gstRate: 0.18,             // on brokerage + exchange charge + SEBI fee
    defaultDp: 15.34,          // DP charge per scrip per sell day (Zerodha/CDSL), editable
    delivery: { sttBuy: 0.001, sttSell: 0.001, stampBuy: 0.00015 },
    intraday: { sttBuy: 0, sttSell: 0.00025, stampBuy: 0.00003, brokerageRate: 0.0003, brokerageCap: 20 },
    cess: 0.04,
    stcgRate: 0.20,            // held 12 months or less
    ltcgRate: 0.125,           // held more than 12 months
    ltcgExemption: 125000      // per financial year
  };

  /** Risk-to-reward = (sell − buy) / (buy − stopLoss). */
  function riskReward(buy, sell, stop) {
    if (!isNum(buy) || !isNum(sell) || !isNum(stop)) return null;
    if (stop >= buy) return { error: "Stop-loss must be below the entry price" };
    if (sell <= buy) return { error: "Sell target must be above the entry price" };
    const ratio = (sell - buy) / (buy - stop);
    let verdict, cls;
    if (ratio >= 2) { verdict = "Good"; cls = "good"; }
    else if (ratio >= 1) { verdict = "Okay"; cls = "okay"; }
    else { verdict = "Poor"; cls = "poor"; }
    return { ratio, verdict, cls, reward: sell - buy, risk: buy - stop };
  }

  /** Max shares so that a stop-loss hit loses at most riskPct% of capital. */
  function positionSize(capital, riskPct, entry, stop) {
    if (!isNum(capital) || capital <= 0) return { error: "Enter your trading capital" };
    if (!isNum(riskPct) || riskPct <= 0 || riskPct > 100) return { error: "Enter a max risk % between 0 and 100" };
    if (!isNum(entry) || entry <= 0) return { error: "Entry price unavailable" };
    if (!isNum(stop)) return { error: "Set a stop-loss to size the position" };
    if (stop >= entry) return { error: "Stop-loss must be below the entry price" };
    const riskPerShare = entry - stop;
    const maxRiskAmt = capital * riskPct / 100;
    const byRisk = Math.floor(maxRiskAmt / riskPerShare);
    const byCapital = Math.floor(capital / entry);
    const shares = Math.max(0, Math.min(byRisk, byCapital));
    return {
      riskPerShare, maxRiskAmt, shares,
      amount: shares * entry,
      riskIfStopped: shares * riskPerShare,
      cappedByCapital: byCapital < byRisk
    };
  }

  /** New average cost after buying addQty more at addPrice. */
  function averageDown(buy, qty, addQty, addPrice) {
    if (!isNum(buy) || !isNum(qty) || qty <= 0) return { error: "Enter your purchased price and quantity" };
    if (!isNum(addPrice) || addPrice <= 0) return { error: "Set a next target buy price" };
    if (!isNum(addQty) || addQty <= 0) return { error: "Enter how many more shares you'd buy" };
    const newQty = qty + addQty;
    const newAvg = (buy * qty + addPrice * addQty) / newQty;
    return { newQty, newAvg, changePct: ((newAvg - buy) / buy) * 100, extraCost: addPrice * addQty };
  }

  /** Brokerage for one order. Delivery: flat user value. Intraday: min(0.03% of order, ₹20). */
  function orderBrokerage(value, mode, flatPerOrder) {
    if (mode === "intraday") return Math.min(INDIA.intraday.brokerageRate * value, INDIA.intraday.brokerageCap);
    return isNum(flatPerOrder) && flatPerOrder > 0 ? flatPerOrder : 0;
  }

  /**
   * Itemised Indian equity charges for one buy + one sell.
   * opts: { exchange: "NSE"|"BSE", mode: "delivery"|"intraday", brokeragePerOrder, dpCharge }
   */
  function indiaCharges(buyValue, sellValue, opts = {}) {
    const mode = opts.mode === "intraday" ? "intraday" : "delivery";
    const r = INDIA[mode];
    const txnRate = INDIA.txnRate[opts.exchange === "BSE" ? "BSE" : "NSE"];
    const turnover = buyValue + sellValue;
    const brokerage = orderBrokerage(buyValue, mode, opts.brokeragePerOrder) + orderBrokerage(sellValue, mode, opts.brokeragePerOrder);
    const stt = r.sttBuy * buyValue + r.sttSell * sellValue;
    const txn = txnRate * turnover;
    const sebi = INDIA.sebiRate * turnover;
    const stamp = r.stampBuy * buyValue;
    const gst = INDIA.gstRate * (brokerage + txn + sebi);
    const dp = mode === "intraday" ? 0 : (isNum(opts.dpCharge) && opts.dpCharge >= 0 ? opts.dpCharge : INDIA.defaultDp);
    const total = brokerage + stt + txn + sebi + stamp + gst + dp;
    return { mode, brokerage, stt, txn, sebi, stamp, gst, dp, total, txnRate };
  }

  /**
   * Net outcome of selling qty shares bought at buy and sold at sell.
   * opts: { isIndia, brokeragePerOrder, holding: "short"|"long", ltcgUsed, exchange, mode, dpCharge }
   */
  function tradeOutcome(buy, sell, qty, opts = {}) {
    if (!isNum(buy) || !isNum(sell) || !isNum(qty) || qty <= 0 || buy <= 0) {
      return { error: "Enter purchased price, target sell price and quantity" };
    }
    const buyValue = buy * qty;
    const sellValue = sell * qty;
    const gross = sellValue - buyValue;
    const bpo = isNum(opts.brokeragePerOrder) && opts.brokeragePerOrder > 0 ? opts.brokeragePerOrder : 0;

    if (!opts.isIndia) {
      const brokerage = 2 * bpo;
      return { isIndia: false, buyValue, sellValue, gross, charges: { brokerage, total: brokerage }, totalCharges: brokerage, tax: null, net: gross - brokerage };
    }

    const charges = indiaCharges(buyValue, sellValue, { ...opts, brokeragePerOrder: bpo });
    if (charges.mode === "intraday") {
      // Speculative business income, taxed at the individual's slab rate: not computed.
      return { isIndia: true, intraday: true, buyValue, sellValue, gross, charges, totalCharges: charges.total, tax: null, net: gross - charges.total };
    }
    // STT is not deductible for capital gains; other transaction costs are.
    const deductible = charges.total - charges.stt;
    const taxableGain = gross - deductible;
    let tax = 0, baseRate, exemptionApplied = 0;
    if (opts.holding === "long") {
      baseRate = INDIA.ltcgRate;
      const remaining = Math.max(0, INDIA.ltcgExemption - (isNum(opts.ltcgUsed) ? Math.max(0, opts.ltcgUsed) : 0));
      if (taxableGain > 0) {
        exemptionApplied = Math.min(remaining, taxableGain);
        tax = (taxableGain - exemptionApplied) * baseRate * (1 + INDIA.cess);
      }
    } else {
      baseRate = INDIA.stcgRate;
      if (taxableGain > 0) tax = taxableGain * baseRate * (1 + INDIA.cess);
    }
    return {
      isIndia: true, intraday: false, buyValue, sellValue, gross, charges, totalCharges: charges.total,
      taxableGain, taxRate: baseRate * (1 + INDIA.cess), baseRate, exemptionApplied, tax, net: gross - charges.total - tax
    };
  }

  /**
   * Sell price at which the round trip nets zero after charges (pre-tax; no tax on zero gain).
   * buyLots: [{price, qty}] (each lot is one buy order). Delivery charges.
   * opts: { isIndia, brokeragePerOrder, exchange, dpCharge }
   */
  function breakEvenPrice(buyLots, opts = {}) {
    const lots = (buyLots || []).filter(l => isNum(l.price) && isNum(l.qty) && l.qty > 0);
    if (!lots.length) return null;
    const qty = lots.reduce((a, l) => a + l.qty, 0);
    const buyValue = lots.reduce((a, l) => a + l.price * l.qty, 0);
    const bpo = isNum(opts.brokeragePerOrder) && opts.brokeragePerOrder > 0 ? opts.brokeragePerOrder : 0;
    if (!opts.isIndia) {
      return (buyValue + bpo * lots.length + bpo) / qty;
    }
    const txnRate = INDIA.txnRate[opts.exchange === "BSE" ? "BSE" : "NSE"];
    const d = INDIA.delivery;
    const dp = isNum(opts.dpCharge) && opts.dpCharge >= 0 ? opts.dpCharge : INDIA.defaultDp;
    const buyCharges = lots.reduce((a, l) => {
      const v = l.price * l.qty;
      const txn = txnRate * v, sebi = INDIA.sebiRate * v;
      return a + d.sttBuy * v + txn + sebi + d.stampBuy * v + bpo + INDIA.gstRate * (bpo + txn + sebi);
    }, 0);
    const sellRate = d.sttSell + (txnRate + INDIA.sebiRate) * (1 + INDIA.gstRate);
    const sellFixed = bpo * (1 + INDIA.gstRate) + dp;
    return (buyValue + buyCharges + sellFixed) / (qty * (1 - sellRate));
  }

  return { INDIA, riskReward, positionSize, averageDown, indiaCharges, tradeOutcome, breakEvenPrice };
})();

if (typeof module !== "undefined" && module.exports) module.exports = TradeTools;
