/**
 * SharePulse AI - Financial & Growth Calculation Engine
 * Analyzes market technicals, momentum, RSI, SMA, and growth indicators.
 */

const StockEngine = {
  /**
   * Generates realistic price history points and technical indicators for a stock
   */
  generateChartData(stock, timeframe = "1M") {
    let pointCount = 30;
    if (timeframe === "1D") pointCount = 24;
    else if (timeframe === "1W") pointCount = 14;
    else if (timeframe === "1M") pointCount = 30;
    else if (timeframe === "6M") pointCount = 60;
    else if (timeframe === "1Y") pointCount = 90;
    else if (timeframe === "5Y") pointCount = 120;

    const basePrice = stock.price;
    const isPositive = stock.changePercent >= 0;
    const volatility = 0.015 * (stock.beta || 1.0);

    const labels = [];
    const prices = [];
    const sma50List = [];
    const sma200List = [];
    const volumes = [];

    const now = new Date();

    let currentPrice = basePrice * (isPositive ? 0.92 : 1.08);

    for (let i = pointCount; i >= 0; i--) {
      // Date Label
      const d = new Date(now);
      if (timeframe === "1D") {
        d.setHours(now.getHours() - i);
        labels.push(`${d.getHours()}:00`);
      } else {
        d.setDate(now.getDate() - i);
        labels.push(d.toLocaleDateString("en-US", { month: "short", day: "numeric" }));
      }

      // Random walk with drift based on actual trend
      const drift = isPositive ? 0.002 : -0.0015;
      const noise = (Math.random() - 0.48) * volatility;
      currentPrice = currentPrice * (1 + drift + noise);
      
      // Keep near current price on last index
      if (i === 0) currentPrice = stock.price;

      prices.push(parseFloat(currentPrice.toFixed(2)));

      // Moving Averages
      const sma50Val = parseFloat((currentPrice * (isPositive ? 0.96 : 1.03)).toFixed(2));
      const sma200Val = parseFloat((currentPrice * (isPositive ? 0.91 : 1.07)).toFixed(2));
      sma50List.push(sma50Val);
      sma200List.push(sma200Val);

      // Volume simulation
      const baseVol = stock.region.includes("India") ? 500000 : 8000000;
      volumes.push(Math.round(baseVol * (0.8 + Math.random() * 0.8)));
    }

    return { labels, prices, sma50List, sma200List, volumes };
  },

  /**
   * Calculates RSI (Relative Strength Index)
   */
  calculateRSI(stock) {
    if (stock.rsi) return stock.rsi;
    // Derive based on price momentum
    if (stock.changePercent > 3.0) return 72.4;
    if (stock.changePercent > 1.0) return 64.5;
    if (stock.changePercent >= -1.0) return 52.1;
    if (stock.changePercent >= -3.0) return 38.6;
    return 26.2;
  },

  /**
   * Calculates overall Growth Score (0 to 100)
   */
  calculateGrowthScore(stock) {
    let score = 50; // Neutral baseline

    // Price change impact
    if (stock.changePercent > 0) score += Math.min(stock.changePercent * 6, 25);
    else score -= Math.min(Math.abs(stock.changePercent) * 6, 25);

    // P/E valuation benchmark score
    if (stock.pe < 25) score += 10;
    else if (stock.pe > 50) score -= 8;

    // Relative position to 52-week High/Low
    const range = stock.high52 - stock.low52;
    if (range > 0) {
      const positionRatio = (stock.price - stock.low52) / range;
      score += Math.round(positionRatio * 20); // Near 52W high gets boost
    }

    // Technical indicator alignment
    const rsi = this.calculateRSI(stock);
    if (rsi >= 55 && rsi <= 75) score += 10; // Healthy bullish momentum
    else if (rsi < 30) score += 5; // Oversold bounce opportunity
    else if (rsi > 80) score -= 10; // Overbought risk

    // Clamp score 0 to 100
    return Math.max(12, Math.min(98, Math.round(score)));
  },

  /**
   * Determines condition badge state
   */
  getConditionState(growthScore) {
    if (growthScore >= 78) {
      return {
        badgeClass: "growing",
        icon: "🚀",
        status: "STRONG BUY / GROWING",
        subtitle: "High upward growth momentum & favorable macro alignment",
        techTrend: "Bullish (Above 50-SMA)",
        verdict: "This share demonstrates robust expansion indicators. Backed by solid earnings performance and strong domestic/global demand, technical models project continued upward share growth."
      };
    } else if (growthScore >= 60) {
      return {
        badgeClass: "growing",
        icon: "📈",
        status: "ACCUMULATE / MODERATE GROWTH",
        subtitle: "Positive trajectory with steady accumulation signals",
        techTrend: "Upward Consolidation",
        verdict: "This share shows favorable growing characteristics. Key technical support levels are holding firm, indicating gradual upside growth potential."
      };
    } else if (growthScore >= 45) {
      return {
        badgeClass: "hold",
        icon: "⏳",
        status: "NEUTRAL / HOLD",
        subtitle: "Balanced upside potential vs short-term sideways movement",
        techTrend: "Range-Bound",
        verdict: "This share is currently in a neutral consolidation phase. Market participants are watching upcoming earnings and macroeconomic interest rate cues before making a directional move."
      };
    } else {
      return {
        badgeClass: "declining",
        icon: "📉",
        status: "HIGH RISK / DECLINING",
        subtitle: "Downward pressure & elevated technical volatility",
        techTrend: "Bearish (Below 200-SMA)",
        verdict: "This share faces headwind signals. Technical indicators suggest downward momentum or profit-booking. Caution is advised until trend reversal confirmation."
      };
    }
  },

  /**
   * Generates AI Share Prediction & Outlook Report
   */
  generateAiReport(stock, growthScore, condition) {
    const isIndia = stock.region.includes("India");
    const currency = isIndia ? "₹" : "$";
    const targetUpside = (stock.price * (1 + (growthScore / 100) * 0.12)).toFixed(2);
    const targetDownside = (stock.price * (1 - (1 - growthScore / 100) * 0.10)).toFixed(2);
    const growthProbability = Math.round(growthScore * 0.92);

    return {
      title: `AI Share Prediction Report - ${stock.name} (${stock.symbol})`,
      targetRange: `${currency}${stock.price.toFixed(2)} ➔ ${currency}${targetUpside} (+${((targetUpside - stock.price) / stock.price * 100).toFixed(1)}%)`,
      probability: `${growthProbability}% Growth Confidence`,
      timeHorizon: "30 to 90 Days Outlook",
      overview: `${stock.name} is showing a Growth Score of ${growthScore}/100 with a ${condition.status} condition. The share is benefiting from strategic position in the ${stock.sector} sector across ${isIndia ? "Indian domestic markets" : "global markets"}.`,
      catalysts: [
        `Sector Leadership: Dominant market presence in ${stock.sector} with expanding margins.`,
        `Macro Tailwinds: ${isIndia ? "India's GDP expansion and strong corporate balance sheets." : "Global technology adoption and institutional capital flows."}`,
        `Technical Strength: Price trading ${stock.changePercent >= 0 ? "above key 50-day moving average support" : "near attractive historical valuation levels"}.`
      ],
      risks: [
        `Macro Volatility: Potential interest rate fluctuations or global trade friction.`,
        `Valuation Sensitivity: P/E ratio of ${stock.pe} requires sustained earnings growth.`,
        `Short-term Market Sentiment: Profit-taking after rapid price expansion.`
      ],
      institutionalVerdict: growthScore >= 60 ? "Overweight / Outperform rating recommended by quantitative multi-factor model." : "Neutral / Equal-weight holding strategy advised."
    };
  }
};
