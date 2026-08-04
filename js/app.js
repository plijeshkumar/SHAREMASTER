/**
 * SharePulse AI - Core Application Controller (Multi-Watchlist Enabled)
 * Connects stock engine, multi-watchlist manager, search, and navigation.
 */

document.addEventListener("DOMContentLoaded", () => {
  // Load custom user stocks from localStorage if available
  const savedCustomStocks = JSON.parse(localStorage.getItem("sharepulse_custom_stocks")) || [];
  savedCustomStocks.forEach(cs => {
    if (!STOCK_DATABASE.some(s => s.symbol === cs.symbol)) {
      STOCK_DATABASE.push(cs);
    }
  });

  // DOM Elements - Login
  const loginOverlay = document.getElementById("loginOverlay");
  const appContainer = document.getElementById("appContainer");
  const loginUsername = document.getElementById("loginUsername");
  const loginPassword = document.getElementById("loginPassword");
  const loginBtn = document.getElementById("loginBtn");
  const loginError = document.getElementById("loginError");
  const logoutBtn = document.getElementById("logoutBtn");

  function renderIndicesTicker() {
    if (!indicesTicker) return;
    const indices = [
      { name: "NIFTY 50", val: "22,450.30", chg: "+0.45%" },
      { name: "SENSEX", val: "73,980.12", chg: "+0.32%" },
      { name: "NASDAQ", val: "16,210.05", chg: "-1.12%" },
      { name: "S&P 500", val: "5,120.40", chg: "-0.85%" }
    ];
    indicesTicker.innerHTML = indices.map(i => `
      <span class="ticker-item ${i.chg.startsWith('+') ? 'positive' : 'negative'}">
        ${i.name}: ${i.val} (${i.chg})
      </span>
    `).join('<span style="color:var(--border-color)">|</span>');
  }

  // App State
  let currentStock = STOCK_DATABASE[0]; // Default: Reliance Industries
  let currentWatchlistFilter = "all";
  let currentNewsFilter = "all";
  let currentTimeframe = "1M";
  let activeView = "analyzer"; // "analyzer" or "watchlists"

  // DOM Elements - Navigation & Views
  const dashboardContent = document.getElementById("dashboardContent");
  const watchlistsHubView = document.getElementById("watchlistsHubView");
  const navTabs = document.querySelectorAll(".app-nav-tabs .nav-tab");
  const totalWatchlistsPill = document.getElementById("totalWatchlistsPill");

  // DOM Elements - Watchlist Select & Header Controls
  const activeWatchlistSelect = document.getElementById("activeWatchlistSelect");
  const activeWatchlistTitle = document.getElementById("activeWatchlistTitle");
  const openCreateListBtn = document.getElementById("openCreateListBtn");
  const btnHubCreateWatchlist = document.getElementById("btnHubCreateWatchlist");
  const renameCurrentListBtn = document.getElementById("renameCurrentListBtn");
  const deleteCurrentListBtn = document.getElementById("deleteCurrentListBtn");
  const watchlistItems = document.getElementById("watchlistItems");
  const watchlistCount = document.getElementById("watchlistCount");
  const presetChips = document.getElementById("presetChips");
  const watchlistsGrid = document.getElementById("watchlistsGrid");

  // DOM Elements - Stock Header
  const companyName = document.getElementById("companyName");
  const companyTicker = document.getElementById("companyTicker");
  const companyRegion = document.getElementById("companyRegion");
  const companySector = document.getElementById("companySector");
  const companyLogo = document.getElementById("companyLogo");
  const currentPrice = document.getElementById("currentPrice");
  const priceChange = document.getElementById("priceChange");
  const lastUpdatedTime = document.getElementById("lastUpdatedTime");
  const toggleWatchlistBtn = document.getElementById("toggleWatchlistBtn");
  const watchlistBtnText = document.getElementById("watchlistBtnText");

  // Scorecard & Context DOM
  const conditionBadge = document.getElementById("conditionBadge");
  const badgeIcon = document.getElementById("badgeIcon");
  const badgeStatus = document.getElementById("badgeStatus");
  const badgeSubtitle = document.getElementById("badgeSubtitle");
  const growthScoreVal = document.getElementById("growthScoreVal");
  const dialProgress = document.getElementById("dialProgress");
  const techTrendVal = document.getElementById("techTrendVal");
  const rsiVal = document.getElementById("rsiVal");
  const indiaSentimentVal = document.getElementById("indiaSentimentVal");
  const worldSentimentVal = document.getElementById("worldSentimentVal");
  const quickVerdictText = document.getElementById("quickVerdictText");

  const indiaImpactTag = document.getElementById("indiaImpactTag");
  const indiaImpactPill = document.getElementById("indiaImpactPill");
  const indiaContextList = document.getElementById("indiaContextList");
  const globalImpactTag = document.getElementById("globalImpactTag");
  const globalImpactPill = document.getElementById("globalImpactPill");
  const globalContextList = document.getElementById("globalContextList");

  // Metrics DOM
  const metricMarketCap = document.getElementById("metricMarketCap");
  const metricPe = document.getElementById("metricPe");
  const metric52High = document.getElementById("metric52High");
  const metric52Low = document.getElementById("metric52Low");
  const metricRsi = document.getElementById("metricRsi");
  const metricSma50 = document.getElementById("metricSma50");
  const metricSma200 = document.getElementById("metricSma200");
  const metricDivYield = document.getElementById("metricDivYield");
  const signalPills = document.getElementById("signalPills");

  // News Feed DOM
  const newsFeedList = document.getElementById("newsFeedList");
  const stockSearchInput = document.getElementById("stockSearchInput");
  const searchResultsDropdown = document.getElementById("searchResultsDropdown");
  const refreshDataBtn = document.getElementById("refreshDataBtn");
  const indicesTicker = document.getElementById("indicesTicker");

  // Toast Container
  const toastContainer = document.getElementById("toastContainer");

  // Modal 1: Create Watchlist
  const createWatchlistModalOverlay = document.getElementById("createWatchlistModalOverlay");
  const closeCreateWatchlistModalBtn = document.getElementById("closeCreateWatchlistModalBtn");
  const cancelCreateWatchlistBtn = document.getElementById("cancelCreateWatchlistBtn");
  const confirmCreateWatchlistBtn = document.getElementById("confirmCreateWatchlistBtn");
  const newWatchlistNameInput = document.getElementById("newWatchlistNameInput");
  const newWatchlistRegionSelect = document.getElementById("newWatchlistRegionSelect");

  // Modal 2: Save to Multi-Watchlists
  const saveToWatchlistsModalOverlay = document.getElementById("saveToWatchlistsModalOverlay");
  const closeSaveModalBtn = document.getElementById("closeSaveModalBtn");
  const confirmSaveToWatchlistsBtn = document.getElementById("confirmSaveToWatchlistsBtn");
  const saveModalStockTitle = document.getElementById("saveModalStockTitle");
  const saveModalStockSubtitle = document.getElementById("saveModalStockSubtitle");
  const watchlistsChecklist = document.getElementById("watchlistsChecklist");
  const inlineWatchlistNameInput = document.getElementById("inlineWatchlistNameInput");
  const inlineCreateWatchlistBtn = document.getElementById("inlineCreateWatchlistBtn");

  // Modal 3: Custom Ticker Add
  const openAddTickerBtn = document.getElementById("openAddTickerBtn");
  const addTickerModalOverlay = document.getElementById("addTickerModalOverlay");
  const closeAddTickerModalBtn = document.getElementById("closeAddTickerModalBtn");
  const cancelAddTickerBtn = document.getElementById("cancelAddTickerBtn");
  const confirmAddTickerBtn = document.getElementById("confirmAddTickerBtn");
  const customTickerInput = document.getElementById("customTickerInput");
  const customTickerRegion = document.getElementById("customTickerRegion");

  // Modal 4: AI Analysis
  const openAiAnalysisBtn = document.getElementById("openAiAnalysisBtn");
  const aiModalOverlay = document.getElementById("aiModalOverlay");
  const closeAiModalBtn = document.getElementById("closeAiModalBtn");
  const closeModalFooterBtn = document.getElementById("closeModalFooterBtn");
  const aiModalTitle = document.getElementById("aiModalTitle");
  const aiModalSubtitle = document.getElementById("aiModalSubtitle");
  const aiModalBody = document.getElementById("aiModalBody");
  const printReportBtn = document.getElementById("printReportBtn");

  // -------------------------------------------------------------------------
  // Dynamic Stock Creator Helper
  // -------------------------------------------------------------------------
  function createDynamicStock(rawSymbol, regionInput = null) {
    let symbol = rawSymbol.trim().toUpperCase();
    const isIndia = regionInput ? regionInput.includes("India") : (symbol.endsWith(".NS") || symbol.endsWith(".BO") || symbol.length > 5);
    if (isIndia && !symbol.includes(".")) {
      symbol += ".NS";
    }

    const estPrice = isIndia ? (400 + Math.random() * 2600) : (80 + Math.random() * 350);
    const changePct = (Math.random() - 0.45) * 4.5;
    const changeVal = (estPrice * changePct) / 100;

    return {
      symbol: symbol,
      name: `${symbol.replace(".NS", "").replace(".BO", "")} Corporation`,
      region: isIndia ? "India 🇮🇳" : "Global 🌐",
      exchange: isIndia ? "NSE" : "NASDAQ",
      sector: isIndia ? "Diversified Growth" : "Technology / Global",
      price: parseFloat(estPrice.toFixed(2)),
      change: parseFloat(changeVal.toFixed(2)),
      changePercent: parseFloat(changePct.toFixed(2)),
      marketCap: isIndia ? `₹${Math.round(30000 + Math.random() * 400000)} Cr` : `$${Math.round(30 + Math.random() * 700)} Billion`,
      pe: parseFloat((16 + Math.random() * 32).toFixed(1)),
      high52: parseFloat((estPrice * 1.16).toFixed(2)),
      low52: parseFloat((estPrice * 0.81).toFixed(2)),
      divYield: `${(0.2 + Math.random() * 1.8).toFixed(2)}%`,
      beta: parseFloat((0.75 + Math.random() * 0.7).toFixed(2)),
      indiaImpactTag: isIndia ? "Domestic Demand & Sector Expansion" : "Global IT Integration Flow",
      globalImpactTag: "Global Macro Rates & Sector Demand",
      preset: false
    };
  }

  function saveCustomStocks() {
    const customList = STOCK_DATABASE.filter(s => !s.preset && !["ICICIBANK.NS", "BHARTIARTL.NS", "TATASTEEL.NS", "MSFT", "AMZN"].includes(s.symbol));
    localStorage.setItem("sharepulse_custom_stocks", JSON.stringify(customList));
  }

  // -------------------------------------------------------------------------
  // Initialization & Authentication
  // -------------------------------------------------------------------------
  async function initApp() {
    setupAuthListeners();
    const authStatus = await checkAuthStatus();
    
    if (authStatus.authenticated) {
      showApp();
    } else {
      showLogin();
    }
  }

  function showApp() {
    loginOverlay.classList.remove("active");
    appContainer.style.display = "flex";
    
    // Load watchlists from backend
    WatchlistManager.fetchWatchlists().then(() => {
      renderIndicesTicker();
      renderPresetChips();
      renderWatchlistDropdown();
      renderWatchlist();
      selectStock(currentStock).catch(e => console.error("selectStock error:", e));

      setupEventListeners();
      startRealtimeSimulation();
    }).catch(e => {
      console.error("showApp init error:", e);
      fetch('/api/log_error', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ msg: 'showApp init error', error: e.stack }) });
    });
  }

  function showLogin() {
    appContainer.style.display = "none";
    loginOverlay.classList.add("active");
  }

  async function checkAuthStatus() {
    try {
      const res = await fetch("/api/auth/status");
      return await res.json();
    } catch (e) {
      console.error(e);
      return { authenticated: false };
    }
  }

  function setupAuthListeners() {
    if (loginBtn) {
      loginBtn.addEventListener("click", async () => {
        const username = loginUsername.value.trim();
        const password = loginPassword.value.trim();
        loginError.style.display = "none";

        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
          });
          const data = await res.json();
          if (data.success) {
            showApp();
          } else {
            loginError.textContent = data.message;
            loginError.style.display = "block";
          }
        } catch (e) {
          loginError.textContent = "Server error. Please try again later.";
          loginError.style.display = "block";
        }
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.reload();
      });
    }
  }

  // -------------------------------------------------------------------------
  // Toast Notifications
  // -------------------------------------------------------------------------
  function showToast(message, type = "info") {
    if (!toastContainer) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type === "remove" ? "toast-remove" : ""}`;
    toast.innerHTML = `
      <span style="font-size:1.1rem;">${type === "remove" ? "🗑️" : "⭐"}</span>
      <span>${message}</span>
    `;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(-10px)";
      toast.style.transition = "all 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }

  // -------------------------------------------------------------------------
  // Navigation & Views Controller
  // -------------------------------------------------------------------------
  function switchView(viewName) {
    activeView = viewName;
    navTabs.forEach(tab => tab.classList.toggle("active", tab.getAttribute("data-view") === viewName));

    if (viewName === "analyzer") {
      dashboardContent.style.display = "flex";
      watchlistsHubView.style.display = "none";
    } else if (viewName === "watchlists") {
      dashboardContent.style.display = "none";
      watchlistsHubView.style.display = "block";
      renderWatchlistsHub();
    }
  }

  // -------------------------------------------------------------------------
  // Multi-Watchlist Selector & Dropdown Routine
  // -------------------------------------------------------------------------
  function renderWatchlistDropdown() {
    const watchlists = WatchlistManager.getWatchlists();
    const activeId = WatchlistManager.getActiveWatchlistId();

    if (activeWatchlistSelect) {
      activeWatchlistSelect.innerHTML = watchlists.map(w => `
        <option value="${w.id}" ${w.id === activeId ? 'selected' : ''}>
          ${w.name} (${w.symbols.length})
        </option>
      `).join('');
    }

    if (totalWatchlistsPill) {
      totalWatchlistsPill.textContent = `${watchlists.length} Watchlist${watchlists.length > 1 ? 's' : ''}`;
    }

    const activeList = WatchlistManager.getActiveWatchlist();
    if (activeWatchlistTitle) {
      activeWatchlistTitle.textContent = activeList ? activeList.name : "Watchlist Shares";
    }
  }

  function renderWatchlist() {
    const activeList = WatchlistManager.getActiveWatchlist();
    if (!activeList) return;

    // Ensure all symbols in active watchlist are in STOCK_DATABASE
    activeList.symbols.forEach(symbol => {
      if (!STOCK_DATABASE.some(s => s.symbol === symbol)) {
        STOCK_DATABASE.push(createDynamicStock(symbol));
      }
    });

    const filteredSymbols = STOCK_DATABASE.filter(s => {
      if (!activeList.symbols.includes(s.symbol)) return false;
      if (currentWatchlistFilter === "india") return s.region.includes("India");
      if (currentWatchlistFilter === "global") return s.region.includes("Global");
      return true;
    });

    if (watchlistCount) watchlistCount.textContent = activeList.symbols.length;
    if (!watchlistItems) return;

    if (filteredSymbols.length === 0) {
      watchlistItems.innerHTML = `
        <div style="padding:1.5rem 0.5rem; text-align:center; color:var(--text-muted); font-size:0.8rem;">
          No shares match the "${currentWatchlistFilter.toUpperCase()}" filter in <strong>${activeList.name}</strong>.<br>
          Click <strong>+</strong> or search to add shares!
        </div>
      `;
      return;
    }

    watchlistItems.innerHTML = filteredSymbols.map(s => {
      const isIndia = s.region.includes("India");
      const currency = isIndia ? "₹" : "$";
      const growthScore = StockEngine.calculateGrowthScore(s);
      const condition = StockEngine.getConditionState(growthScore);
      const isActive = s.symbol === currentStock.symbol;

      return `
        <div class="watch-item ${isActive ? 'active' : ''}" data-symbol="${s.symbol}">
          <div class="watch-left">
            <div class="watch-symbol">${s.symbol}</div>
            <div class="watch-name">${s.name}</div>
          </div>
          <div class="watch-right">
            <div style="display:flex; align-items:center; gap:0.25rem;">
              <div class="watch-price">${currency}${s.price.toLocaleString()}</div>
              <button class="watch-remove-btn" data-remove="${s.symbol}" title="Remove from Watchlist">&times;</button>
            </div>
            <span class="watch-badge ${condition.badgeClass}">${condition.badgeClass}</span>
          </div>
        </div>
      `;
    }).join('');

    // Click item handler
    document.querySelectorAll(".watch-item").forEach(item => {
      item.addEventListener("click", (e) => {
        if (e.target.classList.contains("watch-remove-btn")) return;
        const symbol = item.getAttribute("data-symbol");
        const found = STOCK_DATABASE.find(s => s.symbol === symbol);
        if (found) {
          if (activeView !== "analyzer") switchView("analyzer");
          selectStock(found);
        }
      });
    });

    // Remove item handler
    document.querySelectorAll(".watch-remove-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const symbol = btn.getAttribute("data-remove");
        const activeWl = WatchlistManager.getActiveWatchlist();
        WatchlistManager.removeSymbolFromWatchlist(activeWl.id, symbol);
        renderWatchlistDropdown();
        renderWatchlist();
        updateWatchlistButtonState();
        showToast(`Removed ${symbol} from ${activeWl.name}`, "remove");
      });
    });
  }

  // -------------------------------------------------------------------------
  // Signal Pills & News Feed Renderers
  // -------------------------------------------------------------------------
  function renderSignalPills(stock, growthScore, rsi) {
    if (!signalPills) return;
    
    const isIndia = stock.region.includes("India");
    let html = '';
    
    if (growthScore >= 70) {
      html += `<span class="signal-pill growing">✓ Strong Upward Momentum</span>`;
      html += `<span class="signal-pill growing">✓ High Institutional Buying</span>`;
    } else if (growthScore >= 40) {
      html += `<span class="signal-pill neutral">⚬ Stable Consolidation</span>`;
      html += `<span class="signal-pill neutral">⚬ Average Volumes</span>`;
    } else {
      html += `<span class="signal-pill declining">✗ Bearish Cross</span>`;
      html += `<span class="signal-pill declining">✗ High Sell Pressure</span>`;
    }
    
    if (rsi > 65) html += `<span class="signal-pill growing">✓ RSI Overbought (Bullish)</span>`;
    else if (rsi < 35) html += `<span class="signal-pill declining">✗ RSI Oversold (Bearish)</span>`;
    else html += `<span class="signal-pill neutral">⚬ RSI Neutral</span>`;
    
    if (isIndia) {
      html += `<span class="signal-pill growing">✓ Strong Domestic DII Flows</span>`;
    } else {
      html += `<span class="signal-pill growing">✓ Global Tech Rebound</span>`;
    }
    
    signalPills.innerHTML = html;
  }

  function renderNewsFeed() {
    if (!newsFeedList) return;
    const isIndia = currentStock.region.includes("India");
    
    const baseNews = [
      { time: "2 hours ago", title: `${currentStock.symbol} announces strong quarterly outlook, beats analyst estimates by 12%.`, src: "Market Pulse" },
      { time: "5 hours ago", title: `Institutional investors increase holding in ${currentStock.name} amid market rally.`, src: "Financial Times" }
    ];
    
    const regionNews = isIndia ? [
      { time: "Yesterday", title: "FIIs turn net buyers in Indian equities, boosting large-cap shares.", src: "Economic Times" },
      { time: "2 days ago", title: "RBI maintains repo rate; banking and auto sectors see strong momentum.", src: "Mint" }
    ] : [
      { time: "Yesterday", title: "US Federal Reserve signals potential rate cuts, fueling tech stock surge.", src: "Wall Street Journal" },
      { time: "2 days ago", title: "Global semiconductor demand pushes Nasdaq to new record highs.", src: "Bloomberg" }
    ];
    
    const allNews = [...baseNews, ...regionNews];
    
    newsFeedList.innerHTML = allNews.map(n => `
      <div class="news-item">
        <div class="news-time">${n.time}</div>
        <div class="news-title">${n.title}</div>
        <div class="news-source">— ${n.src}</div>
      </div>
    `).join('');
  }

  // -------------------------------------------------------------------------
  // Stock Selection & UI Updater
  // -------------------------------------------------------------------------
  async function selectStock(stock) {
    try {
      const res = await fetch(`/api/stock/${stock.symbol}`);
      const apiData = await res.json();
      if (apiData.success && apiData.data) {
        Object.assign(stock, apiData.data);
      }
    } catch (e) {
      console.warn("Could not fetch live data:", e);
    }

    try {
      currentStock = stock;
      const isIndia = stock.region.includes("India");
    const currency = isIndia ? "₹" : "$";

    companyName.textContent = stock.name.toUpperCase();
    companyTicker.textContent = stock.symbol;
    companyRegion.textContent = stock.region;
    companySector.textContent = stock.sector;
    companyLogo.textContent = stock.symbol.substring(0, 2);
    companyLogo.style.background = isIndia 
      ? "linear-gradient(135deg, #f97316 0%, #10b981 100%)" 
      : "linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)";

    currentPrice.textContent = `${currency}${stock.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
    
    const isPositive = stock.changePercent >= 0;
    priceChange.className = `price-change ${isPositive ? 'positive' : 'negative'}`;
    priceChange.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
        <polyline points="${isPositive ? '18 15 12 9 6 15' : '6 9 12 15 18 9'}"/>
      </svg>
      ${isPositive ? '+' : ''}${currency}${Math.abs(stock.change).toFixed(2)} (${isPositive ? '+' : ''}${stock.changePercent.toFixed(2)}%)
    `;

    lastUpdatedTime.textContent = `Updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;

    updateWatchlistButtonState();

    const growthScore = StockEngine.calculateGrowthScore(stock);
    const condition = StockEngine.getConditionState(growthScore);
    const rsi = StockEngine.calculateRSI(stock);

    conditionBadge.className = `condition-badge-large ${condition.badgeClass}`;
    badgeIcon.textContent = condition.icon;
    badgeStatus.textContent = condition.status;
    badgeSubtitle.textContent = condition.subtitle;
    
    growthScoreVal.textContent = growthScore;
    const dashOffset = 264 - (264 * growthScore) / 100;
    dialProgress.style.strokeDashoffset = dashOffset;
    dialProgress.style.stroke = condition.badgeClass === "growing" ? "#10b981" : (condition.badgeClass === "hold" ? "#f59e0b" : "#ef4444");

    techTrendVal.textContent = condition.techTrend;
    rsiVal.textContent = `${rsi} (${rsi > 60 ? 'Bullish' : rsi < 40 ? 'Bearish' : 'Neutral'})`;
    indiaSentimentVal.textContent = `Bullish (+${Math.min(95, growthScore + 5)}%)`;
    worldSentimentVal.textContent = `Positive (+${Math.min(90, growthScore)}%)`;
    quickVerdictText.textContent = condition.verdict;

    const context = MarketContextEngine.getContextForStock(stock);
    indiaImpactTag.textContent = context.india.tag;
    indiaImpactPill.className = `impact-pill ${context.india.pillClass}`;
    indiaImpactPill.textContent = context.india.pillText;
    indiaContextList.innerHTML = context.india.bullets.map(b => `<li>${b}</li>`).join('');

    globalImpactTag.textContent = context.global.tag;
    globalImpactPill.className = `impact-pill ${context.global.pillClass}`;
    globalImpactPill.textContent = context.global.pillText;
    globalContextList.innerHTML = context.global.bullets.map(b => `<li>${b}</li>`).join('');

    const chartData = StockEngine.generateChartData(stock, currentTimeframe);
    ChartEngine.renderChart("stockChartCanvas", chartData, stock);

    metricMarketCap.textContent = stock.marketCap;
    metricPe.textContent = stock.pe;
    metric52High.textContent = `${currency}${stock.high52.toLocaleString()}`;
    metric52Low.textContent = `${currency}${stock.low52.toLocaleString()}`;
    metricRsi.textContent = rsi;
    metricSma50.textContent = `${currency}${(stock.price * 0.96).toFixed(2)}`;
    metricSma200.textContent = `${currency}${(stock.price * 0.91).toFixed(2)}`;
    metricDivYield.textContent = stock.divYield;

    renderSignalPills(stock, growthScore, rsi);
    renderNewsFeed();
    renderWatchlist();
    } catch(e) {
      console.error("selectStock sync error:", e);
      fetch('/api/log_error', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ msg: 'selectStock sync error', error: e.stack }) });
      throw e;
    }
  }

  function updateWatchlistButtonState() {
    if (!toggleWatchlistBtn || !watchlistBtnText) return;
    const activeWl = WatchlistManager.getActiveWatchlist();
    const isAdded = activeWl ? activeWl.symbols.includes(currentStock.symbol) : false;

    if (isAdded) {
      toggleWatchlistBtn.classList.remove("btn-outline");
      toggleWatchlistBtn.classList.add("btn-primary");
      watchlistBtnText.textContent = "Saved in Watchlist ✓";
    } else {
      toggleWatchlistBtn.classList.remove("btn-primary");
      toggleWatchlistBtn.classList.add("btn-outline");
      watchlistBtnText.textContent = "Add to Watchlist +";
    }
  }

  // -------------------------------------------------------------------------
  // Save Share to Multi-Watchlists Modal Flow
  // -------------------------------------------------------------------------
  function openSaveToWatchlistsModal(stock = currentStock) {
    const watchlists = WatchlistManager.getWatchlists();
    saveModalStockTitle.textContent = `Save ${stock.symbol} to Watchlists`;
    saveModalStockSubtitle.textContent = `Belongs to ${stock.name}`;

    watchlistsChecklist.innerHTML = watchlists.map(w => {
      const isChecked = w.symbols.includes(stock.symbol);
      return `
        <div class="checklist-item" data-wlid="${w.id}">
          <div class="checklist-left">
            <input type="checkbox" class="checklist-checkbox" id="chk-${w.id}" data-wlid="${w.id}" ${isChecked ? 'checked' : ''}>
            <label for="chk-${w.id}" class="checklist-name" style="cursor:pointer;">${w.name}</label>
          </div>
          <span class="checklist-count">${w.symbols.length} shares</span>
        </div>
      `;
    }).join('');

    saveToWatchlistsModalOverlay.classList.add("active");

    // Checklist item row click
    document.querySelectorAll(".checklist-item").forEach(row => {
      row.addEventListener("click", (e) => {
        if (e.target.classList.contains("checklist-checkbox")) return;
        const chk = row.querySelector(".checklist-checkbox");
        if (chk) {
          chk.checked = !chk.checked;
        }
      });
    });
  }

  function setupMultiWatchlistsModal() {
    const closeModal = () => saveToWatchlistsModalOverlay.classList.remove("active");
    if (closeSaveModalBtn) closeSaveModalBtn.addEventListener("click", closeModal);
    saveToWatchlistsModalOverlay.addEventListener("click", (e) => {
      if (e.target === saveToWatchlistsModalOverlay) closeModal();
    });

    confirmSaveToWatchlistsBtn.addEventListener("click", () => {
      const checkboxes = document.querySelectorAll(".checklist-checkbox");
      const stockSymbol = currentStock.symbol;

      checkboxes.forEach(chk => {
        const wlId = chk.getAttribute("data-wlid");
        if (chk.checked) {
          WatchlistManager.addSymbolToWatchlist(wlId, stockSymbol);
        } else {
          WatchlistManager.removeSymbolFromWatchlist(wlId, stockSymbol);
        }
      });

      renderWatchlistDropdown();
      renderWatchlist();
      updateWatchlistButtonState();
      closeModal();
      showToast(`Updated Watchlists for ${stockSymbol}`, "add");
    });

    inlineCreateWatchlistBtn.addEventListener("click", () => {
      const name = inlineWatchlistNameInput.value.trim();
      if (name) {
        const newWl = WatchlistManager.createWatchlist(name, "All", [currentStock.symbol]);
        inlineWatchlistNameInput.value = "";
        openSaveToWatchlistsModal(currentStock); // Refresh modal list
        renderWatchlistDropdown();
        renderWatchlist();
        showToast(`Created Watchlist "${name}" & saved ${currentStock.symbol}!`, "add");
      }
    });
  }

  // -------------------------------------------------------------------------
  // Create New Watchlist Modal Flow
  // -------------------------------------------------------------------------
  function setupCreateWatchlistModal() {
    const openModal = () => {
      newWatchlistNameInput.value = "";
      createWatchlistModalOverlay.classList.add("active");
      newWatchlistNameInput.focus();
    };

    if (openCreateListBtn) openCreateListBtn.addEventListener("click", openModal);
    if (btnHubCreateWatchlist) btnHubCreateWatchlist.addEventListener("click", openModal);

    const closeModal = () => createWatchlistModalOverlay.classList.remove("active");
    if (closeCreateWatchlistModalBtn) closeCreateWatchlistModalBtn.addEventListener("click", closeModal);
    if (cancelCreateWatchlistBtn) cancelCreateWatchlistBtn.addEventListener("click", closeModal);
    createWatchlistModalOverlay.addEventListener("click", (e) => {
      if (e.target === createWatchlistModalOverlay) closeModal();
    });

    confirmCreateWatchlistBtn.addEventListener("click", () => {
      const name = newWatchlistNameInput.value.trim();
      if (!name) return;
      const region = newWatchlistRegionSelect.value;
      const newWl = WatchlistManager.createWatchlist(name, region, [currentStock.symbol]);

      closeModal();
      renderWatchlistDropdown();
      renderWatchlist();
      if (activeView === "watchlists") renderWatchlistsHub();
      showToast(`Created new Watchlist "${name}"!`, "add");
    });
  }

  // -------------------------------------------------------------------------
  // Watchlists Hub Overview Grid Renderer
  // -------------------------------------------------------------------------
  function renderWatchlistsHub() {
    const watchlists = WatchlistManager.getWatchlists();
    const activeId = WatchlistManager.getActiveWatchlistId();

    watchlistsGrid.innerHTML = watchlists.map(w => {
      const stockObjs = STOCK_DATABASE.filter(s => w.symbols.includes(s.symbol));
      const isActive = w.id === activeId;

      return `
        <div class="watchlist-hub-card ${isActive ? 'active' : ''}">
          <div class="hub-card-header">
            <div class="hub-card-title">${w.name}</div>
            <span class="hub-card-count">${w.symbols.length} shares</span>
          </div>

          <div class="hub-stock-chips">
            ${stockObjs.slice(0, 8).map(s => `
              <span class="hub-stock-chip">${s.symbol}</span>
            `).join('')}
            ${w.symbols.length > 8 ? `<span class="hub-stock-chip">+${w.symbols.length - 8} more</span>` : ''}
          </div>

          <div class="hub-card-actions">
            <button class="btn btn-sm btn-outline btn-open-hub-wl" data-wlid="${w.id}">
              ${isActive ? '✓ Active List' : 'Open List ➔'}
            </button>
            ${!w.isDefault ? `<button class="watch-remove-btn btn-delete-hub-wl" data-wlid="${w.id}" title="Delete Watchlist">🗑️ Delete</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    document.querySelectorAll(".btn-open-hub-wl").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-wlid");
        WatchlistManager.setActiveWatchlistId(id);
        renderWatchlistDropdown();
        renderWatchlist();
        switchView("analyzer");
      });
    });

    document.querySelectorAll(".btn-delete-hub-wl").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-wlid");
        const wl = watchlists.find(w => w.id === id);
        if (confirm(`Delete watchlist "${wl.name}"?`)) {
          WatchlistManager.deleteWatchlist(id);
          renderWatchlistDropdown();
          renderWatchlist();
          renderWatchlistsHub();
          showToast(`Deleted watchlist`, "remove");
        }
      });
    });
  }

  // -------------------------------------------------------------------------
  // Custom Ticker Modal & Search
  // -------------------------------------------------------------------------
  function setupCustomTickerModal() {
    if (!openAddTickerBtn) return;
    openAddTickerBtn.addEventListener("click", () => {
      customTickerInput.value = "";
      addTickerModalOverlay.classList.add("active");
      customTickerInput.focus();
    });

    const closeModal = () => addTickerModalOverlay.classList.remove("active");
    if (closeAddTickerModalBtn) closeAddTickerModalBtn.addEventListener("click", closeModal);
    if (cancelAddTickerBtn) cancelAddTickerBtn.addEventListener("click", closeModal);
    addTickerModalOverlay.addEventListener("click", (e) => {
      if (e.target === addTickerModalOverlay) closeModal();
    });

    confirmAddTickerBtn.addEventListener("click", () => {
      let rawSymbol = customTickerInput.value.trim().toUpperCase();
      if (!rawSymbol) return;

      const selectedRegion = customTickerRegion.value;
      let foundStock = STOCK_DATABASE.find(s => s.symbol === rawSymbol || s.name.toUpperCase() === rawSymbol);

      if (!foundStock) {
        foundStock = createDynamicStock(rawSymbol, selectedRegion);
        STOCK_DATABASE.push(foundStock);
        saveCustomStocks();
      }

      const activeWl = WatchlistManager.getActiveWatchlist();
      WatchlistManager.addSymbolToWatchlist(activeWl.id, foundStock.symbol);
      selectStock(foundStock);
      closeModal();
      showToast(`Added ${foundStock.symbol} to ${activeWl.name}!`, "add");
    });
  }

  function setupSearch() {
    if (!stockSearchInput || !searchResultsDropdown) return;

    stockSearchInput.addEventListener("input", (e) => {
      const query = e.target.value.trim().toLowerCase();
      if (!query) {
        searchResultsDropdown.classList.remove("active");
        return;
      }

      const matches = STOCK_DATABASE.filter(s => 
        s.symbol.toLowerCase().includes(query) ||
        s.name.toLowerCase().includes(query) ||
        s.sector.toLowerCase().includes(query)
      );

      const activeWl = WatchlistManager.getActiveWatchlist();

      if (matches.length === 0) {
        searchResultsDropdown.innerHTML = `
          <div class="search-result-item" style="flex-direction:column; align-items:flex-start; gap:0.4rem;">
            <div style="color:var(--text-muted); font-size:0.85rem;">No pre-loaded share matching "${query}".</div>
            <button class="btn btn-primary btn-glow" id="quickAddSearchBtn" style="padding:0.35rem 0.75rem; font-size:0.75rem;">
              + Add & Analyze "${query.toUpperCase()}" Ticker
            </button>
          </div>
        `;

        setTimeout(() => {
          const btn = document.getElementById("quickAddSearchBtn");
          if (btn) {
            btn.addEventListener("click", () => {
              customTickerInput.value = query.toUpperCase();
              addTickerModalOverlay.classList.add("active");
              searchResultsDropdown.classList.remove("active");
            });
          }
        }, 50);
      } else {
        searchResultsDropdown.innerHTML = matches.map(s => {
          const inWatchlist = activeWl.symbols.includes(s.symbol);
          return `
            <div class="search-result-item" data-symbol="${s.symbol}">
              <div class="sr-left">
                <button class="sr-star-btn ${inWatchlist ? 'active' : ''}" data-star="${s.symbol}" title="${inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}">
                  ${inWatchlist ? '★' : '☆'}
                </button>
                <span class="sr-flag">${s.region.includes("India") ? '🇮🇳' : '🌐'}</span>
                <div>
                  <div class="sr-symbol">${s.symbol}</div>
                  <div class="sr-name">${s.name} • ${s.sector}</div>
                </div>
              </div>
              <span class="watch-badge growing">${s.region.includes("India") ? 'NSE' : 'NASDAQ'}</span>
            </div>
          `;
        }).join('');
      }

      searchResultsDropdown.classList.add("active");

      document.querySelectorAll(".search-result-item").forEach(item => {
        item.addEventListener("click", (e) => {
          if (e.target.classList.contains("sr-star-btn")) return;
          const symbol = item.getAttribute("data-symbol");
          const found = STOCK_DATABASE.find(s => s.symbol === symbol);
          if (found) {
            selectStock(found);
            stockSearchInput.value = "";
            searchResultsDropdown.classList.remove("active");
          }
        });
      });

      document.querySelectorAll(".sr-star-btn").forEach(star => {
        star.addEventListener("click", (e) => {
          e.stopPropagation();
          const symbol = star.getAttribute("data-star");
          WatchlistManager.toggleSymbolInWatchlist(activeWl.id, symbol);
          renderWatchlistDropdown();
          renderWatchlist();
          updateWatchlistButtonState();
          const isNowIn = WatchlistManager.isSymbolInWatchlist(activeWl.id, symbol);
          star.innerHTML = isNowIn ? '★' : '☆';
          star.classList.toggle("active", isNowIn);
          showToast(isNowIn ? `Added ${symbol}` : `Removed ${symbol}`, isNowIn ? "add" : "remove");
        });
      });
    });

    document.addEventListener("click", (e) => {
      if (!stockSearchInput.contains(e.target) && !searchResultsDropdown.contains(e.target)) {
        searchResultsDropdown.classList.remove("active");
      }
    });
  }

  // -------------------------------------------------------------------------
  // AI Prediction Report Modal
  // -------------------------------------------------------------------------
  function setupAiModal() {
    if (!openAiAnalysisBtn) return;
    openAiAnalysisBtn.addEventListener("click", () => {
      const growthScore = StockEngine.calculateGrowthScore(currentStock);
      const condition = StockEngine.getConditionState(growthScore);
      const report = StockEngine.generateAiReport(currentStock, growthScore, condition);

      aiModalTitle.textContent = `AI Share Growth Report - ${currentStock.symbol}`;
      aiModalSubtitle.textContent = `Deep analytical evaluation & target outlook for ${currentStock.name}`;

      aiModalBody.innerHTML = `
        <div class="report-target-box">
          <div class="target-item">
            <span class="target-label">30-90 Day Target Range</span>
            <span class="target-value">${report.targetRange}</span>
          </div>
          <div class="target-item">
            <span class="target-label">Growth Probability</span>
            <span class="target-value" style="color:var(--primary);">${report.probability}</span>
          </div>
          <div class="target-item">
            <span class="target-label">Timeframe Horizon</span>
            <span class="target-value" style="color:var(--text-main); font-size:1.1rem;">${report.timeHorizon}</span>
          </div>
        </div>

        <div>
          <div class="report-section-title">📊 Executive Analysis</div>
          <p style="font-size:0.9rem; line-height:1.5; color:var(--text-muted);">${report.overview}</p>
        </div>

        <div>
          <div class="report-section-title" style="color:var(--green-grow);">🚀 Top Growth Catalysts</div>
          <ul class="catalyst-list">
            ${report.catalysts.map(c => `<li>${c}</li>`).join('')}
          </ul>
        </div>

        <div>
          <div class="report-section-title" style="color:var(--red-decline);">⚠️ Key Risk Factors</div>
          <ul class="risk-list">
            ${report.risks.map(r => `<li>${r}</li>`).join('')}
          </ul>
        </div>

        <div style="background:rgba(255,255,255,0.03); padding:1rem; border-radius:var(--radius-sm); border:1px solid var(--border-light);">
          <strong style="color:var(--text-main); font-size:0.85rem;">🏛 Institutional Model Recommendation:</strong>
          <p style="font-size:0.82rem; color:var(--text-muted); margin-top:0.3rem;">${report.institutionalVerdict}</p>
        </div>
      `;

      aiModalOverlay.classList.add("active");
    });

    const closeModal = () => aiModalOverlay.classList.remove("active");
    if (closeAiModalBtn) closeAiModalBtn.addEventListener("click", closeModal);
    if (closeModalFooterBtn) closeModalFooterBtn.addEventListener("click", closeModal);
    if (aiModalOverlay) {
      aiModalOverlay.addEventListener("click", (e) => {
        if (e.target === aiModalOverlay) closeModal();
      });
    }

    if (printReportBtn) {
      printReportBtn.addEventListener("click", () => {
        window.print();
      });
    }
  }

  // -------------------------------------------------------------------------
  // Event Listeners Routine
  // -------------------------------------------------------------------------
  function setupEventListeners() {
    // Navigation view tabs
    navTabs.forEach(tab => {
      tab.addEventListener("click", () => {
        switchView(tab.getAttribute("data-view"));
      });
    });

    // Active Watchlist Dropdown Change
    if (activeWatchlistSelect) {
      activeWatchlistSelect.addEventListener("change", (e) => {
        WatchlistManager.setActiveWatchlistId(e.target.value);
        renderWatchlistDropdown();
        renderWatchlist();
        updateWatchlistButtonState();
      });
    }

    // Rename Current Watchlist
    if (renameCurrentListBtn) {
      renameCurrentListBtn.addEventListener("click", () => {
        const activeWl = WatchlistManager.getActiveWatchlist();
        const newName = prompt(`Rename watchlist "${activeWl.name}":`, activeWl.name);
        if (newName && newName.trim()) {
          WatchlistManager.renameWatchlist(activeWl.id, newName.trim());
          renderWatchlistDropdown();
          renderWatchlist();
          showToast(`Renamed watchlist to "${newName.trim()}"`, "info");
        }
      });
    }

    // Delete Current Watchlist
    if (deleteCurrentListBtn) {
      deleteCurrentListBtn.addEventListener("click", () => {
        const activeWl = WatchlistManager.getActiveWatchlist();
        if (activeWl.isDefault) {
          alert("Default watchlist cannot be deleted.");
          return;
        }
        if (confirm(`Are you sure you want to delete "${activeWl.name}"?`)) {
          WatchlistManager.deleteWatchlist(activeWl.id);
          renderWatchlistDropdown();
          renderWatchlist();
          showToast(`Deleted watchlist`, "remove");
        }
      });
    }

    // Header Watchlist Button -> Opens Multi-Watchlist Save Modal
    if (toggleWatchlistBtn) {
      toggleWatchlistBtn.addEventListener("click", () => {
        openSaveToWatchlistsModal(currentStock);
      });
    }

    // Sidebar Region Filters
    document.querySelectorAll(".market-filter-tabs .tab-btn").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".market-filter-tabs .tab-btn").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        currentWatchlistFilter = tab.getAttribute("data-tab");
        renderWatchlist();
      });
    });

    // Timeframe Selector Buttons
    document.querySelectorAll("#timeframeButtons .tf-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#timeframeButtons .tf-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentTimeframe = btn.getAttribute("data-tf");
        const chartData = StockEngine.generateChartData(currentStock, currentTimeframe);
        ChartEngine.renderChart("stockChartCanvas", chartData, currentStock);
      });
    });

    // News Filter Tabs
    document.querySelectorAll(".news-filter-tabs .news-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".news-filter-tabs .news-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        currentNewsFilter = tab.getAttribute("data-newsfilter");
        renderNewsFeed();
      });
    });

    // Refresh Button
    if (refreshDataBtn) {
      refreshDataBtn.addEventListener("click", () => {
        refreshDataBtn.style.transform = "rotate(360deg)";
        refreshDataBtn.style.transition = "transform 0.5s ease";
        setTimeout(() => { refreshDataBtn.style.transform = "none"; }, 500);
        
        const tickDelta = (Math.random() - 0.48) * (currentStock.price * 0.003);
        currentStock.price = parseFloat((currentStock.price + tickDelta).toFixed(2));
        currentStock.change = parseFloat((currentStock.change + tickDelta).toFixed(2));
        selectStock(currentStock);
      });
    }

    setupSearch();
    setupAiModal();
    setupCreateWatchlistModal();
    setupMultiWatchlistsModal();
    setupCustomTickerModal();
  }

  // -------------------------------------------------------------------------
  // Realtime Simulation
  // -------------------------------------------------------------------------
  function renderPresetChips() {
    if (!presetChips) return;
    presetChips.innerHTML = STOCK_DATABASE.filter(s => s.preset).map(s => `
      <span class="chip" data-symbol="${s.symbol}">${s.symbol}</span>
    `).join('');

    document.querySelectorAll(".chip").forEach(chip => {
      chip.addEventListener("click", () => {
        const symbol = chip.getAttribute("data-symbol");
        const found = STOCK_DATABASE.find(s => s.symbol === symbol);
        if (found) {
          const activeWl = WatchlistManager.getActiveWatchlist();
          WatchlistManager.addSymbolToWatchlist(activeWl.id, symbol);
          renderWatchlistDropdown();
          renderWatchlist();
          selectStock(found);
          showToast(`Added ${symbol} to ${activeWl.name}!`, "add");
        }
      });
    });
  }

  function startRealtimeSimulation() {
    setInterval(() => {
      if (!currentStock) return;
      const delta = (Math.random() - 0.48) * (currentStock.price * 0.001);
      currentStock.price = parseFloat((currentStock.price + delta).toFixed(2));
      const currency = currentStock.region.includes("India") ? "₹" : "$";
      if (currentPrice) {
        currentPrice.textContent = `${currency}${currentStock.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
      }
    }, 4000);
  }

  // Run application
  initApp();
});
