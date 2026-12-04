/**
 * SharePulse AI - Trade Plan Manager
 * Stores per-share price plans: purchased price, target sell price, next target buy price, stop-loss.
 * Also evaluates where the current price sits relative to those targets.
 */
const TradePlanManager = (function() {
  let plans = {}; // symbol -> plan

  async function fetchPlans() {
    try {
      const res = await fetch("/api/tradeplans");
      if (res.ok) plans = await res.json();
    } catch (e) {
      console.error("Failed to fetch trade plans:", e);
    }
  }

  function getPlan(symbol) {
    return plans[symbol] || null;
  }

  function hasTargets(plan) {
    return !!plan && (plan.buyPrice != null || plan.sellPrice != null || plan.nextBuyPrice != null || plan.stopLoss != null);
  }

  async function savePlan(symbol, plan) {
    const res = await fetch(`/api/tradeplans/${encodeURIComponent(symbol)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(plan)
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || "Save failed");
    plans[data.plan.symbol] = data.plan;
    return data.plan;
  }

  async function deletePlan(symbol) {
    await fetch(`/api/tradeplans/${encodeURIComponent(symbol)}`, { method: "DELETE" });
    delete plans[symbol];
  }

  /**
   * Compare current price with the plan.
   * zone: "stop" (price <= stop-loss; takes precedence), "sell" (price >= sell target),
   *       "buy" (price <= next buy target), "between", or null when no targets are set.
   */
  function evaluate(plan, price) {
    if (!hasTargets(plan) || typeof price !== "number" || !isFinite(price)) return null;
    const pct = (target) => target ? ((target - price) / price) * 100 : null;
    const result = {
      zone: null,
      toSellPct: plan.sellPrice != null ? pct(plan.sellPrice) : null,        // +ve: price must rise
      toNextBuyPct: plan.nextBuyPrice != null ? pct(plan.nextBuyPrice) : null, // -ve: price must fall
      toStopPct: plan.stopLoss != null ? pct(plan.stopLoss) : null,           // -ve: price must fall
      unrealizedPct: null, unrealizedAmt: null,
      targetProfitPct: null, targetProfitAmt: null,
      nextBuyVsCostPct: null
    };

    if (plan.buyPrice) {
      result.unrealizedPct = ((price - plan.buyPrice) / plan.buyPrice) * 100;
      if (plan.quantity) result.unrealizedAmt = (price - plan.buyPrice) * plan.quantity;
      if (plan.sellPrice != null) {
        result.targetProfitPct = ((plan.sellPrice - plan.buyPrice) / plan.buyPrice) * 100;
        if (plan.quantity) result.targetProfitAmt = (plan.sellPrice - plan.buyPrice) * plan.quantity;
      }
      if (plan.nextBuyPrice != null) {
        result.nextBuyVsCostPct = ((plan.nextBuyPrice - plan.buyPrice) / plan.buyPrice) * 100;
      }
    }

    if (plan.stopLoss != null && price <= plan.stopLoss) result.zone = "stop";
    else if (plan.sellPrice != null && price >= plan.sellPrice) result.zone = "sell";
    else if (plan.nextBuyPrice != null && price <= plan.nextBuyPrice) result.zone = "buy";
    else if (plan.sellPrice != null || plan.nextBuyPrice != null || plan.stopLoss != null) result.zone = "between";
    return result;
  }

  function getAllPlans() {
    return plans;
  }

  return { fetchPlans, getPlan, getAllPlans, hasTargets, savePlan, deletePlan, evaluate };
})();

if (typeof module !== "undefined" && module.exports) module.exports = TradePlanManager;
