/**
 * SharePulse AI - India & World Market Context & News Engine
 * Synthesizes macro trends, geopolitical/regulatory impacts, and country-specific news feeds.
 */

const MarketContextEngine = {
  /**
   * Generates country-specific market situation breakdown for India and World
   */
  getContextForStock(stock) {
    const isIndia = stock.region.includes("India");
    
    let indiaImpactTag = "Domestic Demand Strong";
    let indiaImpactPillClass = "positive";
    let indiaImpactPillText = "High Growth Driver";
    let indiaBullets = [
      "Robust Indian GDP expansion (~7% CAGR) driving strong consumer and industrial demand.",
      "Union Budget capex allocation creating favorable order pipelines in key sectors.",
      "Domestic Institutional Investors (DII) and SIP mutual fund inflows providing price support buffer."
    ];

    let globalImpactTag = "Macro Tech & Energy Flow";
    let globalImpactPillClass = "positive";
    let globalImpactPillText = "Moderate Support";
    let globalBullets = [
      "US Federal Reserve monetary policy easing expectations stabilizing global risk assets.",
      "International supply chain normalization improving export margins.",
      "Global institutional allocation increasing towards resilient emerging market growth assets."
    ];

    // Sector-specific contextual nuances
    if (stock.sector.includes("IT") || stock.sector.includes("Software")) {
      indiaImpactTag = "Digital Infrastructure & BFSI Spends";
      indiaBullets[0] = "Indian BFSI digital transformation contracts boosting long-term deal pipelines.";
      indiaBullets[1] = "Subdued attrition rates and salary rationalization improving operating margins.";
      
      globalImpactTag = "US Cloud & Enterprise IT Spending";
      globalBullets[0] = "Discretionary IT spending recovery in US & European banking sectors.";
      globalBullets[1] = "Generative AI enterprise integration contracts driving deal wins.";
    } else if (stock.sector.includes("Auto") || stock.sector.includes("EV")) {
      indiaImpactTag = "EV Adoption & Festive Volume Growth";
      indiaBullets[0] = "PM E-DRIVE scheme and state EV subsidies accelerating consumer transition.";
      indiaBullets[1] = "Commercial vehicle replacement cycle boosting quarterly domestic sales.";
      
      globalImpactTag = "Global Auto Component & Chip Supply";
      globalBullets[0] = "Automotive semiconductor shortages fully resolved globally.";
      globalBullets[1] = "Luxury JLR international vehicle margins maintaining record profitability.";
    } else if (stock.sector.includes("Semiconductor") || stock.sector.includes("AI")) {
      indiaImpactTag = "India Semiconductor Mission & Data Centers";
      indiaBullets[0] = "Government semiconductor fabrication subsidies attracting mega investments.";
      indiaBullets[1] = "Hyper-scale cloud data center expansion in Mumbai, Hyderabad, and Bengaluru.";
      
      globalImpactTag = "Global GenAI Hardware Boom";
      globalBullets[0] = "Unprecedented global GPU & AI accelerator demand across hyperscalers.";
      globalBullets[1] = "Next-generation Blackwell architecture expanding high-margin enterprise sales.";
    }

    if (stock.changePercent < -1.5) {
      indiaImpactPillClass = "negative";
      indiaImpactPillText = "Short-term Pressure";
      globalImpactPillClass = "negative";
      globalImpactPillText = "Global Headwind";
    }

    return {
      india: { tag: indiaImpactTag, pillClass: indiaImpactPillClass, pillText: indiaImpactPillText, bullets: indiaBullets },
      global: { tag: globalImpactTag, pillClass: globalImpactPillClass, pillText: globalImpactPillText, bullets: globalBullets }
    };
  },

  /**
   * Generates dynamic news stream categorized into India and Global news
   */
  getNewsForStock(stock) {
    const isIndia = stock.region.includes("India");
    
    return [
      {
        id: 1,
        title: `${stock.name} Quarterly Performance: Analysts Project Upward Re-rating as Margins Expand`,
        source: isIndia ? "Economic Times India" : "Bloomberg Financial",
        time: "15 mins ago",
        origin: "india",
        originLabel: "🇮🇳 India Market",
        sentiment: "bullish",
        sentimentLabel: "BULLISH 🚀"
      },
      {
        id: 2,
        title: `Global Central Banks Maintain Steady Interest Rate Outlook; Tech & Growth Shares Surge`,
        source: "Reuters Global",
        time: "1 hour ago",
        origin: "global",
        originLabel: "🌐 World Market",
        sentiment: "bullish",
        sentimentLabel: "BULLISH 📈"
      },
      {
        id: 3,
        title: `Indian Equity Mutual Funds Register ₹28,000 Crore Monthly Record Inflow in SIPs`,
        source: "Business Standard India",
        time: "3 hours ago",
        origin: "india",
        originLabel: "🇮🇳 India Market",
        sentiment: "bullish",
        sentimentLabel: "BULLISH 🇮🇳"
      },
      {
        id: 4,
        title: `Energy & Commodity Volatility: Global Analysts Assess Supply Chain Dynamics for ${stock.sector.split("/")[0]}`,
        source: "Wall Street Journal",
        time: "5 hours ago",
        origin: "global",
        originLabel: "🌐 World Market",
        sentiment: "neutral",
        sentimentLabel: "NEUTRAL ⚡"
      },
      {
        id: 5,
        title: `Institutional FII & DII Trading Activity Shows Increased Net Buying in ${stock.symbol}`,
        source: "NSE Live Analytics",
        time: "7 hours ago",
        origin: "india",
        originLabel: "🇮🇳 India Market",
        sentiment: "bullish",
        sentimentLabel: "BULLISH 🚀"
      }
    ];
  }
};
