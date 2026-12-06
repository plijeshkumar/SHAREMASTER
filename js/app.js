/**
 * SharePulse - Core Application Controller
 * Connects real market data (backend API), multi-watchlists, trade plans, trader tools and alerts.
 * Rule: never display invented numbers. If data is missing, show "—" or "Data unavailable".
 */

document.addEventListener("DOMContentLoaded", () => {
  // -------------------------------------------------------------------------
  // Safe localStorage helpers
  // -------------------------------------------------------------------------
  function lsGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }
  function lsSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  }

  // Custom user tickers: only metadata is kept (any legacy saved prices are discarded).
  const savedCustomStocks = lsGet("sharepulse_custom_stocks", []);
  if (Array.isArray(savedCustomStocks)) {
    savedCustomStocks.forEach(cs => {
      if (!cs || !cs.symbol || STOCK_DATABASE.some(s => s.symbol === cs.symbol)) return;
      const stub = makeStockStub(cs.symbol, cs.region);
      if (cs.name && !/ Corporation$/.test(cs.name)) stub.name = cs.name; // legacy random names ended with " Corporation"
      if (cs.currency) stub.currency = cs.currency;
      if (cs.exchange) stub.exchange = cs.exchange;
      STOCK_DATABASE.push(stub);
    });
  }

  const $ = (id) => document.getElementById(id);
  const esc = Fmt.esc;
  const isNum = Fmt.isNum;

  // DOM Elements - Login
  const loginOverlay = $("loginOverlay");
  const appContainer = $("appContainer");
  const loginUsername = $("loginUsername");
  const loginPassword = $("loginPassword");
  const loginBtn = $("loginBtn");
  const loginError = $("loginError");
  const logoutBtn = $("logoutBtn");

  // App State
  let currentStock = STOCK_DATABASE[0];
  let currentWatchlistFilter = "all";
  let currentTimeframe = "1M";
  let activeView = "analyzer";
  let indicesData = null;           // array from /api/indices, or null if unavailable
  let indicesError = false;
  const analysisCache = {};         // symbol -> {data, at}
  let selectSeq = 0;
  let chartSeq = 0;
  let listenersReady = false;

  // DOM - Navigation & Views
  const dashboardContent = $("dashboardContent");
  const watchlistsHubView = $("watchlistsHubView");
  const navTabs = document.querySelectorAll(".app-nav-tabs .nav-tab");
  const totalWatchlistsPill = $("totalWatchlistsPill");

  // DOM - Watchlists
  const activeWatchlistSelect = $("activeWatchlistSelect");
  const activeWatchlistTitle = $("activeWatchlistTitle");
  const openCreateListBtn = $("openCreateListBtn");
  const btnHubCreateWatchlist = $("btnHubCreateWatchlist");
  const renameCurrentListBtn = $("renameCurrentListBtn");
  const deleteCurrentListBtn = $("deleteCurrentListBtn");
  const watchlistItems = $("watchlistItems");
  const watchlistCount = $("watchlistCount");
  const presetChips = $("presetChips");
  const watchlistsGrid = $("watchlistsGrid");

  // DOM - Stock Header
  const companyName = $("companyName");
  const companyTicker = $("companyTicker");
  const companyRegion = $("companyRegion");
  const companySector = $("companySector");
  const companyLogo = $("companyLogo");
  const currentPrice = $("currentPrice");
  const priceChange = $("priceChange");
  const lastUpdatedTime = $("lastUpdatedTime");
  const toggleWatchlistBtn = $("toggleWatchlistBtn");
  const watchlistBtnText = $("watchlistBtnText");
  const marketStatusPill = $("marketStatusPill");
  const marketStatusText = $("marketStatusText");

  // DOM - Score card
  const conditionBadge = $("conditionBadge");
  const badgeIcon = $("badgeIcon");
  const badgeStatus = $("badgeStatus");
  const badgeSubtitle = $("badgeSubtitle");
  const growthScoreVal = $("growthScoreVal");
  const dialProgress = $("dialProgress");
  const scoreBreakdown = $("scoreBreakdown");
  const quickVerdictText = $("quickVerdictText");

  // DOM - Snapshot / fundamentals
  const benchmarkRows = $("benchmarkRows");
  const fundamentalsGrid = $("fundamentalsGrid");
  const fundamentalsTag = $("fundamentalsTag");

  // DOM - Performance & Outlook
  const perfOutlookBody = $("perfOutlookBody");
  const perfAsOf = $("perfAsOf");

  // DOM - Metrics
  const metricEls = {
    marketCap: $("metricMarketCap"), pe: $("metricPe"), high52: $("metric52High"), low52: $("metric52Low"),
    rsi: $("metricRsi"), macd: $("metricMacd"), sma50: $("metricSma50"), sma200: $("metricSma200"),
    vol: $("metricVol"), divYield: $("metricDivYield"), ret1M: $("metricRet1M"), ret1Y: $("metricRet1Y")
  };
  const metricsAsOf = $("metricsAsOf");
  const signalPills = $("signalPills");

  // DOM - Chart
  const chartStatus = $("chartStatus");
  const legendSma50 = $("legendSma50");
  const legendSma200 = $("legendSma200");

  // DOM - News, search, indices
  const newsFeedList = $("newsFeedList");
  const newsForLabel = $("newsForLabel");
  const stockSearchInput = $("stockSearchInput");
  const searchResultsDropdown = $("searchResultsDropdown");
  const indicesTicker = $("indicesTicker");
  const totalAnalyzedCount = $("totalAnalyzedCount");
  const toastContainer = $("toastContainer");

  // Modal 1: Create Watchlist
  const createWatchlistModalOverlay = $("createWatchlistModalOverlay");
  const closeCreateWatchlistModalBtn = $("closeCreateWatchlistModalBtn");
  const cancelCreateWatchlistBtn = $("cancelCreateWatchlistBtn");
  const confirmCreateWatchlistBtn = $("confirmCreateWatchlistBtn");
  const newWatchlistNameInput = $("newWatchlistNameInput");
  const newWatchlistRegionSelect = $("newWatchlistRegionSelect");

  // Modal 2: Save to Multi-Watchlists
  const saveToWatchlistsModalOverlay = $("saveToWatchlistsModalOverlay");
  const closeSaveModalBtn = $("closeSaveModalBtn");
  const confirmSaveToWatchlistsBtn = $("confirmSaveToWatchlistsBtn");
  const saveModalStockTitle = $("saveModalStockTitle");
  const saveModalStockSubtitle = $("saveModalStockSubtitle");
  const watchlistsChecklist = $("watchlistsChecklist");
  const inlineWatchlistNameInput = $("inlineWatchlistNameInput");
  const inlineCreateWatchlistBtn = $("inlineCreateWatchlistBtn");

  // Modal 3: Custom Ticker Add
  const openAddTickerBtn = $("openAddTickerBtn");
  const addTickerModalOverlay = $("addTickerModalOverlay");
  const closeAddTickerModalBtn = $("closeAddTickerModalBtn");
  const cancelAddTickerBtn = $("cancelAddTickerBtn");
  const confirmAddTickerBtn = $("confirmAddTickerBtn");
  const customTickerInput = $("customTickerInput");
  const customTickerRegion = $("customTickerRegion");

  // Modal 4: Analysis Report
  const openAiAnalysisBtn = $("openAiAnalysisBtn");
  const aiModalOverlay = $("aiModalOverlay");
  const closeAiModalBtn = $("closeAiModalBtn");
  const closeModalFooterBtn = $("closeModalFooterBtn");
  const aiModalTitle = $("aiModalTitle");
  const aiModalSubtitle = $("aiModalSubtitle");
  const aiModalBody = $("aiModalBody");
  const printReportBtn = $("printReportBtn");

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------
  const cur = (stock = currentStock) => Fmt.currencyOf(stock);
  const money = (v, stock = currentStock, digits = 2) => Fmt.money(v, cur(stock), digits);
  const livePrice = (stock = currentStock) => (stock && stock.live && isNum(stock.price)) ? stock.price : null;

  function findStock(symbol) {
    return STOCK_DATABASE.find(s => s.symbol === symbol);
  }
  function ensureStock(symbol) {
    let s = findStock(symbol);
    if (!s) {
      s = makeStockStub(symbol);
      STOCK_DATABASE.push(s);
    }
    return s;
  }

  function saveCustomStocks() {
    const customList = STOCK_DATABASE
      .filter(s => !BUILTIN_SYMBOLS.includes(s.symbol))
      .map(s => ({ symbol: s.symbol, name: s.name, region: s.region, exchange: s.exchange, currency: s.currency }));
    lsSet("sharepulse_custom_stocks", customList);
  }

  /** Merge /api/stock data; null metadata (exchange/sector/name/region) doesn't erase known values. */
  function mergeStockData(stock, d) {
    if (!stock || !d) return;
    Object.entries(d).forEach(([k, v]) => {
      if (v == null && ["name", "region", "exchange", "sector", "currency", "symbol"].includes(k)) return;
      stock[k] = v;
    });
  }

  /** Copy live quote fields into a stock object. */
  function applyQuote(stock, q) {
    if (!stock || !q) return;
    if (isNum(q.price)) {
      stock.price = q.price;
      stock.change = isNum(q.change) ? q.change : null;
      stock.changePercent = isNum(q.changePercent) ? q.changePercent : null;
      stock.live = true;
      stock.quoteAt = Date.now();
    }
    if (q.name && (!stock.name || stock.name === stock.symbol)) stock.name = q.name;
  }

  // -------------------------------------------------------------------------
  // Initialization & Authentication
  // -------------------------------------------------------------------------
  async function initApp() {
    setupAuthListeners();
    const authStatus = await checkAuthStatus();
    if (authStatus.authenticated) showApp();
    else showLogin();
  }

  function showApp() {
    loginOverlay.classList.remove("active");
    appContainer.style.display = "flex";

    Promise.all([WatchlistManager.fetchWatchlists(), TradePlanManager.fetchPlans()]).then(() => {
      if (totalAnalyzedCount) totalAnalyzedCount.textContent = STOCK_DATABASE.length;
      renderPresetChips();
      renderWatchlistDropdown();
      renderWatchlist();
      if (!listenersReady) {
        setupEventListeners();
        listenersReady = true;
      }
      selectStock(currentStock);
      loadIndices();
      loadAiStatus();
      refreshWatchlistQuotes();
      startPolling();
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
  function showToast(message, type = "info", duration = 2800) {
    if (!toastContainer) return;
    const icons = { remove: "🗑️", error: "⚠️", alert: "🔔", add: "⭐", info: "ℹ️" };
    const toast = document.createElement("div");
    toast.className = `toast ${type === "remove" || type === "error" ? "toast-remove" : ""} ${type === "alert" ? "toast-alert" : ""}`;
    toast.innerHTML = `<span style="font-size:1.1rem;">${icons[type] || "⭐"}</span><span>${esc(message)}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(-10px)";
      toast.style.transition = "all 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  // -------------------------------------------------------------------------
  // Navigation & Views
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
  // Indices ticker & market status
  // -------------------------------------------------------------------------
  async function loadIndices() {
    try {
      const data = await MarketData.indices();
      indicesData = Array.isArray(data) ? data : [];
      indicesError = false;
    } catch (e) {
      console.warn("Indices unavailable:", e.message);
      indicesError = true;
      if (!indicesData) indicesData = null;
    }
    renderIndicesTicker();
    renderBenchmarks();
  }

  function renderIndicesTicker() {
    if (!indicesTicker) return;
    const items = (indicesData || []).filter(i => i && isNum(i.price));
    if (!items.length) {
      indicesTicker.classList.add("static");
      indicesTicker.innerHTML = `<div class="index-item loading">${indicesError ? "Index data unavailable" : "Loading market indices…"}</div>`;
      return;
    }
    indicesTicker.classList.remove("static");
    const html = items.map(i => {
      const cls = isNum(i.changePercent) ? (i.changePercent >= 0 ? "positive" : "negative") : "";
      return `<div class="index-item">
        <span class="index-name">${esc(i.name)}</span>
        <span class="index-val">${Fmt.num(i.price)}</span>
        <span class="index-change ${cls}">${isNum(i.change) ? (i.change > 0 ? "+" : "") + Fmt.num(i.change) : "—"} (${Fmt.pct(i.changePercent)})</span>
      </div>`;
    }).join("");
    // Duplicated so the CSS marquee (translateX -50%) loops seamlessly
    indicesTicker.innerHTML = html + html;
  }

  function renderMarketStatus() {
    if (!marketStatusPill) return;
    const st = MarketHours.status(currentStock);
    marketStatusPill.classList.toggle("closed", st.known && !st.open);
    marketStatusPill.classList.toggle("unknown", !st.known);
    marketStatusText.textContent = st.text;
    marketStatusPill.title = st.title;
  }

  // -------------------------------------------------------------------------
  // Watchlist dropdown & sidebar
  // -------------------------------------------------------------------------
  function renderWatchlistDropdown() {
    const watchlists = WatchlistManager.getWatchlists();
    const activeId = WatchlistManager.getActiveWatchlistId();
    if (activeWatchlistSelect) {
      activeWatchlistSelect.innerHTML = watchlists.map(w => `
        <option value="${esc(w.id)}" ${w.id === activeId ? 'selected' : ''}>${esc(w.name)} (${w.symbols.length})</option>
      `).join('');
    }
    if (totalWatchlistsPill) {
      totalWatchlistsPill.textContent = `${watchlists.length} Watchlist${watchlists.length !== 1 ? 's' : ''}`;
    }
    const activeList = WatchlistManager.getActiveWatchlist();
    if (activeWatchlistTitle) activeWatchlistTitle.textContent = activeList ? activeList.name : "Watchlist Shares";
  }

  const ZONE_BADGES = {
    stop: { text: "⛔ Stop-loss hit", title: "Price is at or below your stop-loss" },
    sell: { text: "🎯 Sell zone", title: "Sell target reached" },
    buy: { text: "🛒 Buy zone", title: "Next buy price reached" },
    between: { text: "🎯 Plan", title: "Trade plan set" }
  };

  function renderWatchlist() {
    const activeList = WatchlistManager.getActiveWatchlist();
    if (!activeList) return;
    activeList.symbols.forEach(ensureStock);

    const filtered = activeList.symbols.map(findStock).filter(s => {
      if (!s) return false;
      if (currentWatchlistFilter === "india") return s.region.includes("India");
      if (currentWatchlistFilter === "global") return !s.region.includes("India");
      return true;
    });

    if (watchlistCount) watchlistCount.textContent = activeList.symbols.length;
    if (!watchlistItems) return;

    if (filtered.length === 0) {
      watchlistItems.innerHTML = `
        <div style="padding:1.5rem 0.5rem; text-align:center; color:var(--text-muted); font-size:0.8rem;">
          No shares match the "${esc(currentWatchlistFilter.toUpperCase())}" filter in <strong>${esc(activeList.name)}</strong>.<br>
          Click <strong>+</strong> or search to add shares!
        </div>`;
      return;
    }

    watchlistItems.innerHTML = filtered.map(s => {
      const price = livePrice(s);
      const isActive = s.symbol === currentStock.symbol;
      const ev = TradePlanManager.evaluate(TradePlanManager.getPlan(s.symbol), price);
      const z = ev && ev.zone ? ZONE_BADGES[ev.zone] : null;
      const zoneBadge = z ? `<span class="watch-badge tp-zone-${ev.zone}" title="${esc(z.title)}">${z.text}</span>` : "";
      const chg = price != null && isNum(s.changePercent)
        ? `<span class="watch-badge ${s.changePercent >= 0 ? "growing" : "declining"}" title="Change today">${Fmt.pct(s.changePercent)}</span>`
        : "";
      return `
        <div class="watch-item ${isActive ? 'active' : ''}" data-symbol="${esc(s.symbol)}">
          <div class="watch-left">
            <div class="watch-symbol">${esc(s.symbol)}</div>
            <div class="watch-name">${esc(s.name)}</div>
          </div>
          <div class="watch-right">
            <div style="display:flex; align-items:center; gap:0.25rem;">
              <div class="watch-price" title="${price != null ? "Last quote (may be delayed)" : "Price not loaded"}">${price != null ? money(price, s) : "—"}</div>
              <button class="watch-remove-btn" data-remove="${esc(s.symbol)}" title="Remove from Watchlist">&times;</button>
            </div>
            <div style="display:flex; gap:0.25rem; flex-wrap:wrap; justify-content:flex-end;">
              ${zoneBadge}${chg}
            </div>
          </div>
        </div>`;
    }).join('');

    watchlistItems.querySelectorAll(".watch-item").forEach(item => {
      item.addEventListener("click", (e) => {
        if (e.target.classList.contains("watch-remove-btn")) return;
        const found = findStock(item.getAttribute("data-symbol"));
        if (found) {
          if (activeView !== "analyzer") switchView("analyzer");
          selectStock(found);
        }
      });
    });

    watchlistItems.querySelectorAll(".watch-remove-btn").forEach(btn => {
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
  // Quotes polling & price alerts
  // -------------------------------------------------------------------------
  let lastQuotesAt = 0;
  let quotesInFlight = false;

  function symbolsToQuote() {
    const out = [];
    const add = (s) => { if (s && !out.includes(s)) out.push(s); };
    const active = WatchlistManager.getActiveWatchlist();
    if (active) active.symbols.forEach(add);
    // Shares with a plan that are in any watchlist (so alerts work beyond the active list)
    const watched = new Set(WatchlistManager.getWatchlists().flatMap(w => w.symbols));
    Object.keys(TradePlanManager.getAllPlans()).forEach(sym => { if (watched.has(sym)) add(sym); });
    return out;
  }

  async function fetchQuotesChunked(syms) {
    const chunks = [];
    for (let i = 0; i < syms.length; i += 30) chunks.push(syms.slice(i, i + 30));
    const results = await Promise.allSettled(chunks.map(c => MarketData.quotes(c)));
    const merged = {};
    let anyOk = false;
    results.forEach(r => { if (r.status === "fulfilled") { anyOk = true; Object.assign(merged, r.value || {}); } });
    if (!anyOk) throw (results[0] && results[0].reason) || new Error("Quotes unavailable");
    return merged;
  }

  async function refreshWatchlistQuotes() {
    const syms = symbolsToQuote();
    if (!syms.length || quotesInFlight) return;
    quotesInFlight = true;
    try {
      const data = await fetchQuotesChunked(syms);
      lastQuotesAt = Date.now();
      Object.entries(data || {}).forEach(([sym, q]) => {
        if (!q) return;
        applyQuote(ensureStock(sym), q);
      });
      renderWatchlist();
      if (data && data[currentStock.symbol]) {
        renderHeader();
        renderTradePlanSummary();
      }
      checkAlerts(syms);
    } catch (e) {
      console.warn("Quotes unavailable:", e.message);
    } finally {
      quotesInFlight = false;
    }
  }

  async function refreshCurrentQuote() {
    const stock = currentStock;
    try {
      const d = await MarketData.stock(stock.symbol);
      if (stock !== currentStock) return;
      mergeStockData(stock, d);
      applyQuote(stock, d);
      renderHeader();
      renderMetrics();
      renderTradePlanSummary();
      renderBenchmarks();
      renderWatchlist();
      checkAlerts([stock.symbol]);
    } catch (e) {
      console.warn("Quote refresh failed:", e.message);
    }
  }

  function startPolling() {
    if (startPolling.started) return;
    startPolling.started = true;
    setInterval(() => {
      if (document.hidden) return;
      refreshCurrentQuote();
      refreshWatchlistQuotes();
    }, 60 * 1000);
    setInterval(() => { if (!document.hidden) loadIndices(); }, 5 * 60 * 1000);
    setInterval(renderMarketStatus, 30 * 1000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && Date.now() - lastQuotesAt > 60 * 1000) {
        refreshCurrentQuote();
        refreshWatchlistQuotes();
        renderMarketStatus();
      }
    });
  }

  // Alerts ---------------------------------------------------------------
  const ALERT_KEY = "sharepulse_alerts_enabled";
  let alertsEnabled = !!lsGet(ALERT_KEY, false);
  const firedAlerts = new Set(); // "SYMBOL|zone" per session
  const tpAlertsBtn = $("tpAlertsBtn");
  const tpAlertsStatus = $("tpAlertsStatus");

  const notifSupported = () => typeof window.Notification !== "undefined";

  function renderAlertsStatus() {
    if (!tpAlertsBtn) return;
    let status;
    if (!alertsEnabled) {
      status = "Off";
      tpAlertsBtn.textContent = "Enable price alerts";
    } else {
      tpAlertsBtn.textContent = "Disable price alerts";
      if (notifSupported() && Notification.permission === "granted") status = "On — browser notifications";
      else if (notifSupported() && Notification.permission === "denied") status = "On — notifications blocked by browser, showing in-page messages instead";
      else if (!notifSupported()) status = "On — this browser has no notifications, showing in-page messages";
      else status = "On — showing in-page messages";
    }
    tpAlertsStatus.textContent = status;
    tpAlertsBtn.classList.toggle("btn-primary", alertsEnabled);
    tpAlertsBtn.classList.toggle("btn-outline", !alertsEnabled);
  }

  async function toggleAlerts() {
    if (alertsEnabled) {
      alertsEnabled = false;
      lsSet(ALERT_KEY, false);
      renderAlertsStatus();
      return;
    }
    alertsEnabled = true;
    lsSet(ALERT_KEY, true);
    if (notifSupported() && Notification.permission === "default") {
      try { await Notification.requestPermission(); } catch (e) { /* ignore */ }
    }
    renderAlertsStatus();
    showToast("Price alerts enabled (only while this page is open)", "alert");
    checkAlerts(symbolsToQuote().concat([currentStock.symbol]));
  }

  function checkAlerts(symbols) {
    if (!alertsEnabled) return;
    const watched = new Set(WatchlistManager.getWatchlists().flatMap(w => w.symbols));
    symbols.forEach(sym => {
      if (!watched.has(sym)) return;
      const stock = findStock(sym);
      const plan = TradePlanManager.getPlan(sym);
      const price = livePrice(stock);
      const ev = TradePlanManager.evaluate(plan, price);
      if (!ev || !["stop", "sell", "buy"].includes(ev.zone)) return;
      const key = `${sym}|${ev.zone}`;
      if (firedAlerts.has(key)) return;
      firedAlerts.add(key);
      const msgs = {
        stop: `${sym} hit your stop-loss: ${money(price, stock)} ≤ ${money(plan.stopLoss, stock)}`,
        sell: `${sym} reached your sell target: ${money(price, stock)} ≥ ${money(plan.sellPrice, stock)}`,
        buy: `${sym} reached your next buy price: ${money(price, stock)} ≤ ${money(plan.nextBuyPrice, stock)}`
      };
      notify(`SharePulse price alert`, msgs[ev.zone]);
    });
  }

  function notify(title, body) {
    if (notifSupported() && Notification.permission === "granted") {
      try {
        new Notification(title, { body, tag: body });
        return;
      } catch (e) { /* fall through to toast */ }
    }
    showToast(body, "alert", 8000);
  }

  // -------------------------------------------------------------------------
  // Stock selection
  // -------------------------------------------------------------------------
  async function selectStock(stock) {
    const seq = ++selectSeq;
    currentStock = stock;

    renderHeader(stock.live ? null : "loading");
    renderMarketStatus();
    updateWatchlistButtonState();
    renderTradePlan();
    renderWatchlist();
    renderMetrics();
    renderBenchmarks();
    if (newsForLabel) newsForLabel.textContent = stock.symbol;
    resetAiExplain();

    loadChart();
    loadNews(stock, seq);
    loadAnalysis(stock, seq);

    try {
      const d = await MarketData.stock(stock.symbol);
      if (seq !== selectSeq) return;
      mergeStockData(stock, d);
      applyQuote(stock, d);
      renderHeader();
    } catch (e) {
      if (seq !== selectSeq) return;
      console.warn("Live data unavailable:", e.message);
      renderHeader(stock.live ? null : "error");
    }
    renderMarketStatus();
    renderMetrics();
    renderBenchmarks();
    renderTradePlan();
    renderWatchlist();
    checkAlerts([stock.symbol]);
  }

  function renderHeader(state) {
    const stock = currentStock;
    const isIndia = cur(stock) === "INR";
    companyName.textContent = (stock.name || stock.symbol).toUpperCase();
    companyTicker.textContent = stock.symbol;
    companyRegion.textContent = [stock.region, stock.exchange || "—"].filter(Boolean).join(" · ");
    companySector.textContent = stock.sector || "Sector: —";
    companyLogo.textContent = stock.symbol.replace(/^\^/, "").substring(0, 2);
    companyLogo.style.background = isIndia
      ? "linear-gradient(135deg, #f97316 0%, #10b981 100%)"
      : "linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)";

    const price = livePrice(stock);
    currentPrice.textContent = price != null ? money(price) : "—";
    if (price != null && isNum(stock.changePercent)) {
      const up = stock.changePercent >= 0;
      priceChange.className = `price-change ${up ? 'positive' : 'negative'}`;
      priceChange.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="${up ? '18 15 12 9 6 15' : '6 9 12 15 18 9'}"/>
        </svg>
        ${isNum(stock.change) ? (up ? '+' : '-') + money(Math.abs(stock.change)) : ''} (${Fmt.pct(stock.changePercent)})`;
    } else {
      priceChange.className = "price-change";
      priceChange.innerHTML = "";
    }
    if (state === "loading") lastUpdatedTime.textContent = "Loading live price…";
    else if (price == null) lastUpdatedTime.textContent = "Price data unavailable";
    else lastUpdatedTime.textContent = `Last quote (may be delayed) · fetched ${new Date(stock.quoteAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }

  // -------------------------------------------------------------------------
  // Metrics, signals, benchmarks, fundamentals
  // -------------------------------------------------------------------------
  function setMetric(el, text, cls = "") {
    if (!el) return;
    el.textContent = text;
    el.className = `m-val ${cls}`;
  }

  function renderMetrics() {
    const stock = currentStock;
    const a = getAnalysis(stock.symbol);
    const ind = (a && a.indicators) || {};
    const c = cur(stock);
    const price = livePrice(stock) ?? (a && a.price);

    setMetric(metricEls.marketCap, Fmt.marketCap(isNum(stock.marketCap) ? stock.marketCap : (a && a.fundamentals && a.fundamentals.marketCap), c));
    const pe = isNum(stock.pe) ? stock.pe : (a && a.fundamentals && a.fundamentals.pe);
    setMetric(metricEls.pe, isNum(pe) ? pe.toFixed(1) : "—");
    setMetric(metricEls.high52, Fmt.money(isNum(ind.high52) ? ind.high52 : stock.high52, c));
    setMetric(metricEls.low52, Fmt.money(isNum(ind.low52) ? ind.low52 : stock.low52, c));

    const rsi = ind.rsi14;
    setMetric(metricEls.rsi, isNum(rsi) ? `${rsi.toFixed(1)}${rsi >= 70 ? " · overbought" : rsi <= 30 ? " · oversold" : ""}` : "—",
      isNum(rsi) ? (rsi >= 70 || rsi <= 30 ? "text-warn" : "") : "");
    setMetric(metricEls.macd, isNum(ind.macdHist) ? `${ind.macdHist >= 0 ? "Above" : "Below"} signal` : "—",
      isNum(ind.macdHist) ? (ind.macdHist >= 0 ? "text-success" : "text-danger") : "");
    if (metricEls.macd && isNum(ind.macd)) metricEls.macd.title = `MACD ${ind.macd.toFixed(2)}, signal ${Fmt.num(ind.macdSignal)}, histogram ${ind.macdHist.toFixed(2)}`;
    const vsCls = (sma) => isNum(sma) && isNum(price) ? (price >= sma ? "text-success" : "text-danger") : "";
    setMetric(metricEls.sma50, Fmt.money(ind.sma50, c), vsCls(ind.sma50));
    setMetric(metricEls.sma200, Fmt.money(ind.sma200, c), vsCls(ind.sma200));
    setMetric(metricEls.vol, isNum(ind.volatilityAnnualPct) ? `${ind.volatilityAnnualPct.toFixed(1)}%` : "—");
    const dy = isNum(stock.divYield) ? stock.divYield : (a && a.fundamentals && a.fundamentals.dividendYieldPct);
    setMetric(metricEls.divYield, isNum(dy) ? `${dy.toFixed(2)}%` : "—");
    setMetric(metricEls.ret1M, Fmt.pct(ind.return1M), Fmt.signCls(ind.return1M));
    setMetric(metricEls.ret1Y, Fmt.pct(ind.return1Y), Fmt.signCls(ind.return1Y));
    if (metricsAsOf) {
      metricsAsOf.textContent = a && a.asOf ? `Indicators as of close on ${a.asOf}. Green/red moving averages = price above/below.` : "";
    }
  }

  function renderSignals(a, state) {
    if (!signalPills) return;
    if (state === "loading") { signalPills.innerHTML = `<span class="sig-pill neutral">Loading…</span>`; return; }
    if (!a || !Array.isArray(a.signals) || !a.signals.length) {
      signalPills.innerHTML = `<span class="sig-pill neutral">Data unavailable</span>`;
      return;
    }
    const map = { bullish: ["positive", "▲"], bearish: ["negative", "▼"], neutral: ["neutral", "•"] };
    signalPills.innerHTML = a.signals.map(sg => {
      const [cls, icon] = map[sg.state] || map.neutral;
      return `<span class="sig-pill ${cls}" title="${esc(sg.detail || "")}">${icon} ${esc(sg.name)}</span>`;
    }).join("");
  }

  function homeBenchmark(stock) {
    return cur(stock) === "INR" ? "^NSEI" : "^GSPC";
  }

  function renderBenchmarks() {
    if (!benchmarkRows) return;
    const items = (indicesData || []).filter(i => i && isNum(i.price));
    if (!items.length) {
      benchmarkRows.innerHTML = `<div class="snapshot-empty">${indicesError ? "Index data unavailable" : "Loading indices…"}</div>`;
      return;
    }
    const home = homeBenchmark(currentStock);
    const pick = ["^NSEI", "^GSPC"].map(sym => items.find(i => i.symbol === sym)).filter(Boolean);
    const rows = pick.map(i => `
      <div class="snapshot-row">
        <span>${esc(i.name)}${i.symbol === home ? ' <span class="home-tag">home</span>' : ""}</span>
        <span class="snapshot-val">${Fmt.num(i.price)} <span class="${Fmt.signCls(i.changePercent)}">${Fmt.pct(i.changePercent)}</span></span>
      </div>`);
    const homeIdx = items.find(i => i.symbol === home);
    const price = livePrice();
    if (homeIdx && price != null && isNum(currentStock.changePercent) && isNum(homeIdx.changePercent)) {
      const diff = currentStock.changePercent - homeIdx.changePercent;
      rows.push(`
        <div class="snapshot-row snapshot-rel">
          <span>${esc(currentStock.symbol)} vs ${esc(homeIdx.name)} today</span>
          <span class="snapshot-val ${Fmt.signCls(diff)}">${diff > 0 ? "+" : ""}${diff.toFixed(2)} pts</span>
        </div>`);
    }
    benchmarkRows.innerHTML = rows.join("") || `<div class="snapshot-empty">Benchmark data unavailable</div>`;
  }

  function fundamentalsRows(f, c) {
    const pctOr = (v) => isNum(v) ? `${v.toFixed(1)}%` : "—";
    return [
      ["P/E (trailing)", isNum(f.pe) ? f.pe.toFixed(1) : "—"],
      ["P/E (forward)", isNum(f.forwardPe) ? f.forwardPe.toFixed(1) : "—"],
      ["Price / Book", isNum(f.pb) ? f.pb.toFixed(2) : "—"],
      ["EPS", Fmt.money(f.eps, c)],
      ["Earnings growth", pctOr(f.earningsGrowthPct)],
      ["Revenue growth", pctOr(f.revenueGrowthPct)],
      ["Debt / Equity", isNum(f.debtToEquity) ? f.debtToEquity.toFixed(2) : "—"],
      ["Return on equity", pctOr(f.roePct)],
      ["Profit margin", pctOr(f.profitMarginPct)],
      ["Dividend yield", isNum(f.dividendYieldPct) ? `${f.dividendYieldPct.toFixed(2)}%` : "—"],
      ["Insider holding", pctOr(f.insiderHoldingPct)],
      ["Market cap", Fmt.marketCap(f.marketCap, f.currency || c)]
    ];
  }

  function renderFundamentals(a, state) {
    if (!fundamentalsGrid) return;
    if (state === "loading") { fundamentalsGrid.innerHTML = `<div class="snapshot-empty">Loading fundamentals…</div>`; return; }
    const f = a && a.fundamentals;
    if (!f) {
      fundamentalsGrid.innerHTML = `<div class="snapshot-empty">Data unavailable</div>`;
      if (fundamentalsTag) fundamentalsTag.textContent = "From latest reported financials";
      return;
    }
    if (fundamentalsTag) fundamentalsTag.textContent = [f.sector, f.industry].filter(Boolean).join(" · ") || "From latest reported financials";
    const rows = fundamentalsRows(f, cur());
    fundamentalsGrid.innerHTML = rows.map(([l, v]) => `
      <div class="fund-item"><span class="m-label">${esc(l)}</span><span class="fund-val">${esc(v)}</span></div>`).join("");
  }

  // -------------------------------------------------------------------------
  // Analysis (score, signals, fundamentals, performance)
  // -------------------------------------------------------------------------
  const ANALYSIS_TTL = 10 * 60 * 1000;
  const analysisInFlight = {};

  function getAnalysis(symbol) {
    const c = analysisCache[symbol];
    return c ? c.data : null;
  }

  function fetchAnalysis(symbol) {
    const c = analysisCache[symbol];
    if (c && Date.now() - c.at < ANALYSIS_TTL) return Promise.resolve(c.data);
    if (analysisInFlight[symbol]) return analysisInFlight[symbol];
    const p = MarketData.analysis(symbol).then(data => {
      analysisCache[symbol] = { data, at: Date.now() };
      return data;
    }).finally(() => { delete analysisInFlight[symbol]; });
    analysisInFlight[symbol] = p;
    return p;
  }

  async function loadAnalysis(stock, seq) {
    const cached = getAnalysis(stock.symbol);
    if (cached) renderAnalysisAll(cached);
    else renderAnalysisAll(null, "loading");
    try {
      const a = await fetchAnalysis(stock.symbol);
      if (seq !== selectSeq) return;
      renderAnalysisAll(a);
    } catch (e) {
      if (seq !== selectSeq) return;
      console.warn("Analysis unavailable:", e.message);
      if (!cached) renderAnalysisAll(null, "error", e.message);
    }
  }

  function renderAnalysisAll(a, state, errMsg) {
    renderScoreCard(a, state);
    renderSignals(a, state);
    renderFundamentals(a, state);
    renderPerfOutlook(a, state, errMsg);
    renderMetrics();
  }

  const LABEL_STYLES = {
    Bullish: { cls: "growing", icon: "📈", color: "#10b981" },
    Neutral: { cls: "hold", icon: "⏸️", color: "#f59e0b" },
    Bearish: { cls: "declining", icon: "📉", color: "#ef4444" }
  };

  function renderScoreCard(a, state) {
    const score = a && a.score;
    if (!score || !isNum(score.value)) {
      conditionBadge.className = "condition-badge-large neutral-state";
      badgeIcon.textContent = state === "loading" ? "⏳" : "—";
      badgeStatus.textContent = state === "loading" ? "Loading analysis…" : "Data unavailable";
      badgeSubtitle.textContent = state === "loading" ? "Computed from real daily closing prices" : "Not enough price history to compute a score";
      growthScoreVal.textContent = "—";
      dialProgress.style.strokeDashoffset = 264;
      scoreBreakdown.innerHTML = `<div class="score-row"><span>${state === "loading" ? "Score breakdown loading…" : "Data unavailable"}</span></div>`;
      quickVerdictText.textContent = state === "loading" ? "Loading…" : "Analysis data is unavailable for this share right now.";
      return;
    }
    const st = LABEL_STYLES[score.label] || LABEL_STYLES.Neutral;
    conditionBadge.className = `condition-badge-large ${st.cls}`;
    badgeIcon.textContent = st.icon;
    badgeStatus.textContent = `${String(score.label || "Neutral").toUpperCase()} TREND`;
    badgeSubtitle.textContent = `Rules-based technical score as of ${a.asOf || "last close"} — not a buy/sell recommendation`;
    growthScoreVal.textContent = Math.round(score.value);
    dialProgress.style.strokeDashoffset = 264 - (264 * Math.max(0, Math.min(100, score.value))) / 100;
    dialProgress.style.stroke = st.color;

    const comps = Array.isArray(score.components) ? score.components : [];
    scoreBreakdown.innerHTML = comps.length ? comps.map(cp => `
      <div class="score-row" title="${esc(cp.reason || "")}">
        <span>${esc(cp.label)}</span>
        <strong>${Fmt.num(cp.points, 0)}/${Fmt.num(cp.max, 0)}</strong>
      </div>
      ${cp.reason ? `<div class="score-reason">${esc(cp.reason)}</div>` : ""}`).join("")
      : `<div class="score-row"><span>No breakdown provided</span></div>`;

    const sigs = Array.isArray(a.signals) ? a.signals : [];
    const n = (s) => sigs.filter(x => x.state === s).length;
    const ind = a.indicators || {};
    const parts = [];
    if (sigs.length) parts.push(`${n("bullish")} of ${sigs.length} signals bullish, ${n("bearish")} bearish, ${n("neutral")} neutral.`);
    if (isNum(ind.rsi14)) parts.push(`RSI(14) is ${ind.rsi14.toFixed(1)}${ind.rsi14 >= 70 ? " (overbought zone)" : ind.rsi14 <= 30 ? " (oversold zone)" : ""}.`);
    if (isNum(a.price) && isNum(ind.sma200)) parts.push(`Price is ${a.price >= ind.sma200 ? "above" : "below"} its 200-day average.`);
    parts.push("This describes past price behaviour only.");
    quickVerdictText.textContent = parts.join(" ");
  }

  // Performance & Outlook card ------------------------------------------------
  const PERF_KEYS = ["1W", "1M", "3M", "6M", "1Y", "3Y", "5Y"];

  function rangeBarHtml(pr, price, c) {
    if (!pr || ![pr.low90, pr.high90, pr.low68, pr.high68].every(isNum)) {
      return `<div class="snapshot-empty">Likely range: data unavailable</div>`;
    }
    let lo = pr.low90, hi = pr.high90;
    if (isNum(price)) { lo = Math.min(lo, price); hi = Math.max(hi, price); }
    const pad = (hi - lo) * 0.06 || 1;
    lo -= pad; hi += pad;
    const pos = (v) => ((v - lo) / (hi - lo)) * 100;
    return `
      <div class="range-bar" role="img" aria-label="30-day likely range">
        <div class="range-band range-90" style="left:${pos(pr.low90)}%; width:${pos(pr.high90) - pos(pr.low90)}%"></div>
        <div class="range-band range-68" style="left:${pos(pr.low68)}%; width:${pos(pr.high68) - pos(pr.low68)}%"></div>
        ${isNum(price) ? `<div class="range-now" style="left:${pos(price)}%"><span>Now ${Fmt.money(price, c)}</span></div>` : ""}
      </div>
      <div class="range-legend">
        <span><i class="lg lg-68"></i>68% (about 2 in 3): ${Fmt.money(pr.low68, c)} – ${Fmt.money(pr.high68, c)}</span>
        <span><i class="lg lg-90"></i>90%: ${Fmt.money(pr.low90, c)} – ${Fmt.money(pr.high90, c)}</span>
      </div>`;
  }

  function backtestSentence(bt) {
    if (!bt || !isNum(bt.strategyReturnPct) || !isNum(bt.buyHoldReturnPct)) return null;
    const yrs = isNum(bt.years) ? `${+bt.years.toFixed(1)}y` : "the test period";
    let s = `Following the 50-day-average rule (hold only while price is above its 50-day average) over ${yrs} returned ${Fmt.pct(bt.strategyReturnPct, 1)} vs ${Fmt.pct(bt.buyHoldReturnPct, 1)} for buy-and-hold`;
    if (isNum(bt.maxDrawdownPct) && isNum(bt.buyHoldMaxDrawdownPct)) {
      s += `, with a worst fall of ${Math.abs(bt.maxDrawdownPct).toFixed(1)}% vs ${Math.abs(bt.buyHoldMaxDrawdownPct).toFixed(1)}%`;
    }
    s += ".";
    if (bt.strategyReturnPct < bt.buyHoldReturnPct) s += " The rule did worse than simply holding the share.";
    else if (bt.strategyReturnPct > bt.buyHoldReturnPct) s += " The rule did better than simply holding the share over this period.";
    return s;
  }

  function renderPerfOutlook(a, state, errMsg) {
    if (!perfOutlookBody) return;
    if (perfAsOf) perfAsOf.textContent = a && a.asOf ? `As of close ${a.asOf}` : "";
    if (!a) {
      perfOutlookBody.innerHTML = state === "loading"
        ? `<div class="perf-loading"><span class="spinner"></span> Loading performance &amp; outlook for ${esc(currentStock.symbol)}…</div>`
        : `<div class="perf-error">⚠️ Performance data unavailable for ${esc(currentStock.symbol)}${errMsg ? ` (${esc(errMsg)})` : ""}. <button type="button" class="btn btn-outline btn-xs" id="perfRetryBtn">Retry</button></div>`;
      const retry = $("perfRetryBtn");
      if (retry) retry.addEventListener("click", () => { delete analysisCache[currentStock.symbol]; loadAnalysis(currentStock, selectSeq); });
      return;
    }

    const c = cur();
    const p = a.performance || {};
    const r = p.returns || {};
    const bench = p.benchmark || {};
    const br = bench.returns || {};
    const op = p.outperformance || {};
    const benchName = bench.name || "Benchmark";
    // Compact numbers so very large multi-year returns (e.g. +20633.2%) keep the table narrow.
    const compact = (v) => {
      const a = Math.abs(v), sign = v > 0 ? "+" : v < 0 ? "-" : "";
      if (a >= 10000) return `${sign}${(a / 1000).toFixed(1)}k`;
      if (a >= 1000) return `${sign}${Math.round(a).toLocaleString("en-IN")}`;
      if (a >= 100) return `${sign}${Math.round(a)}`;
      return `${sign}${a.toFixed(1)}`;
    };
    const cell = (v, colored) => `<td class="${colored ? Fmt.signCls(v) : ""}" title="${isNum(v) ? Fmt.pct(v, 2) : ""}">${isNum(v) ? compact(v) + "%" : "—"}</td>`;
    const ppCell = (v) => `<td class="${Fmt.signCls(v)}" title="${isNum(v) ? v.toFixed(2) + " pts" : ""}">${isNum(v) ? compact(v) : "—"}</td>`;

    const perfTable = a.performance ? `
      <div class="perf-table-wrap">
        <table class="perf-table">
          <thead><tr><th></th>${PERF_KEYS.map(k => `<th>${k}</th>`).join("")}</tr></thead>
          <tbody>
            <tr><th>${esc(currentStock.symbol)}</th>${PERF_KEYS.map(k => cell(r[k], true)).join("")}</tr>
            <tr><th>${esc(benchName)}</th>${PERF_KEYS.map(k => cell(br[k], false)).join("")}</tr>
            <tr class="perf-op"><th title="Share return minus index return, in percentage points">vs index (pts)</th>${PERF_KEYS.map(k => ppCell(op[k])).join("")}</tr>
          </tbody>
        </table>
      </div>` : `<div class="snapshot-empty">Performance data unavailable</div>`;

    const stat = (label, v, colored = true, title = "") =>
      `<div class="perf-stat" ${title ? `title="${esc(title)}"` : ""}><span class="m-label">${label}</span><span class="perf-stat-val ${colored ? Fmt.signCls(v) : ""}">${Fmt.pct(v, 1, colored)}</span></div>`;
    const stats = a.performance ? `
      <div class="perf-stats">
        ${stat("3Y CAGR", p.annualizedReturn3Y, true, "Compound annual growth rate over 3 years")}
        ${stat("5Y CAGR", p.annualizedReturn5Y, true, "Compound annual growth rate over 5 years")}
        ${stat("Max drawdown (1Y)", isNum(p.maxDrawdown1YPct) ? -Math.abs(p.maxDrawdown1YPct) : null, true, "Largest peak-to-trough fall in the last year")}
        ${stat("Best month", p.bestMonthPct)}
        ${stat("Worst month", p.worstMonthPct)}
        ${stat("Positive months", p.positiveMonthsPct, false, "Share of the last 36 months that ended higher")}
      </div>` : "";

    const score = a.score;
    const st = score ? (LABEL_STYLES[score.label] || LABEL_STYLES.Neutral) : null;
    const comps = score && Array.isArray(score.components) ? score.components : [];
    const scoreHtml = score && isNum(score.value) ? `
      <div class="outlook-score">
        <div class="outlook-score-num ${st.cls}">${Math.round(score.value)}<small>/100</small></div>
        <div>
          <div class="outlook-score-label ${st.cls}">${esc(score.label)} trend</div>
          <div class="outlook-score-sub">Rules-based technical score, not a recommendation</div>
        </div>
      </div>
      <div class="outlook-comps">
        ${comps.map(cp => {
          const w = isNum(cp.points) && isNum(cp.max) && cp.max > 0 ? Math.max(0, Math.min(100, (cp.points / cp.max) * 100)) : 0;
          return `<div class="outlook-comp" title="${esc(cp.reason || "")}">
            <span class="oc-label">${esc(cp.label)}</span>
            <span class="oc-bar"><span style="width:${w}%"></span></span>
            <span class="oc-pts">${Fmt.num(cp.points, 0)}/${Fmt.num(cp.max, 0)}</span>
          </div>`;
        }).join("")}
      </div>` : `<div class="snapshot-empty">Score unavailable</div>`;

    const pr = a.probabilityRange;
    const priceNow = livePrice() ?? a.price;
    const bt = backtestSentence(a.backtest);

    perfOutlookBody.innerHTML = `
      <div class="perf-grid">
        <div class="perf-block">
          <div class="perf-block-title">Performance vs ${esc(benchName)}</div>
          <div class="cmp-box">
            <div class="cmp-head">
              <div>
                <div class="cmp-title">Growth of ${esc(Fmt.curSym(c))}100</div>
                <div class="cmp-sub" id="cmpSummary">What 100 invested at the start would be worth now</div>
              </div>
              <div class="cmp-controls">
                <div class="timeframe-buttons cmp-ranges">${CMP_RANGES.map(r => `<button type="button" class="tf-btn ${r === compareRange ? "active" : ""}" data-cmp-range="${r}">${r}</button>`).join("")}</div>
                <label class="cmp-log" title="Log scale shows equal % moves as equal heights, so large long-term gains don't flatten the early years"><input type="checkbox" id="cmpLog"> Log scale</label>
              </div>
            </div>
            <div class="cmp-canvas-wrap"><canvas id="compareChartCanvas"></canvas><div class="cmp-status" id="cmpStatus"></div></div>
          </div>
          ${perfTable}
          ${stats}
        </div>
        <div class="perf-block">
          <div class="perf-block-title">Outlook</div>
          ${scoreHtml}
          <div class="outlook-range">
            <div class="outlook-range-title">${pr && pr.days ? pr.days : 30}-day likely price range</div>
            <div class="outlook-range-note">Likely range based on past volatility — not a forecast</div>
            ${rangeBarHtml(pr, priceNow, c)}
          </div>
          <div class="outlook-bt">${bt ? esc(bt) : "Backtest result unavailable."}</div>
        </div>
      </div>
      <p class="perf-note">Past performance doesn't guarantee future returns. These figures describe history and are not investment advice. See <strong>Analysis Report</strong> for details.</p>`;
    mountCompareChart();
  }

  // Growth-of-100 comparison chart (share vs benchmark) -------------------------
  const CMP_RANGES = ["1M", "6M", "1Y", "3Y", "5Y"];
  const compareCache = {};          // "SYM|RANGE" -> {data, at}
  let compareRange = CMP_RANGES.includes(lsGet("sharepulse_compare_range", "1Y")) ? lsGet("sharepulse_compare_range", "1Y") : "1Y";
  let compareLogChoice = null;      // null = automatic; true/false once the user ticks/unticks

  function drawCompare(data) {
    const canvas = $("compareChartCanvas");
    const status = $("cmpStatus");
    const logBox = $("cmpLog");
    const summary = $("cmpSummary");
    if (!canvas) return;
    if (status) status.textContent = "";
    const vals = (data.stock || []).filter(isNum);
    const spread = vals.length ? Math.max(...vals) / Math.max(1e-9, Math.min(...vals)) : 1;
    const useLog = compareLogChoice != null ? compareLogChoice : spread >= 8;   // auto: big multi-fold moves
    if (logBox) logBox.checked = useLog;
    if (summary) {
      const s = data.stockEnd, b = data.benchmarkEnd;
      const bn = (data.benchmark && data.benchmark.name) || "index";
      const fmt = (v) => isNum(v) ? v.toLocaleString("en-IN", { maximumFractionDigits: v >= 1000 ? 0 : 1 }) : "—";
      const cs = Fmt.curSym(cur());
      summary.textContent = `${cs}100 invested ${data.range} ago → ${cs}${fmt(s)} in ${currentStock.symbol} vs ${cs}${fmt(b)} in ${bn}`;
    }
    CompareChart.render(canvas, data, { symbol: currentStock.symbol, log: useLog });
  }

  async function mountCompareChart() {
    const box = document.querySelector(".cmp-box");
    if (!box) return;
    box.querySelectorAll("[data-cmp-range]").forEach(btn => btn.addEventListener("click", () => {
      compareRange = btn.getAttribute("data-cmp-range");
      lsSet("sharepulse_compare_range", compareRange);
      box.querySelectorAll("[data-cmp-range]").forEach(b => b.classList.toggle("active", b === btn));
      loadCompare();
    }));
    const logBox = $("cmpLog");
    if (logBox) logBox.addEventListener("change", () => {
      compareLogChoice = logBox.checked;
      const hit = compareCache[`${currentStock.symbol}|${compareRange}`];
      if (hit) drawCompare(hit.data);
    });
    loadCompare();
  }

  async function loadCompare() {
    const sym = currentStock.symbol, range = compareRange, key = `${sym}|${range}`;
    const status = $("cmpStatus");
    const hit = compareCache[key];
    if (hit && Date.now() - hit.at < ANALYSIS_TTL) { drawCompare(hit.data); return; }
    CompareChart.destroy();
    if (status) status.textContent = "Loading chart…";
    try {
      const data = await MarketData.compare(sym, range);
      compareCache[key] = { data, at: Date.now() };
      if (currentStock.symbol !== sym || compareRange !== range) return;   // user moved on
      drawCompare(data);
    } catch (e) {
      if (currentStock.symbol !== sym || compareRange !== range) return;
      const s = $("cmpStatus");
      if (s) s.textContent = `Chart unavailable for ${range} (${e.message})`;
    }
  }

  // -------------------------------------------------------------------------
  // AI plain-English explanation (Claude, server-side)
  // -------------------------------------------------------------------------
  const aiExplainBtn = $("aiExplainBtn");
  const aiIncludePlan = $("aiIncludePlan");
  const aiPlanToggle = $("aiPlanToggle");
  const aiExplainOut = $("aiExplainOut");
  const AI_NOT_CONFIGURED = "AI explanation isn't set up yet. The server admin needs to add an ANTHROPIC_API_KEY.";
  const AI_HEADINGS = ["In short", "Recent performance", "What the indicators say", "Possible range in the next 30 days", "Fundamentals", "Risks to watch", "Your plan"];
  let aiStatus = null;   // {configured, model} or null if unknown
  let aiSeq = 0;

  async function loadAiStatus() {
    try {
      const res = await fetch("/api/ai/status", { credentials: "same-origin" });
      const body = await res.json();
      aiStatus = body && body.success && body.data ? body.data : null;
    } catch (e) {
      aiStatus = null;
    }
  }

  function updateAiPlanToggle() {
    if (!aiPlanToggle) return;
    const has = !!TradePlanManager.getPlan(currentStock.symbol);
    aiPlanToggle.style.display = has ? "" : "none";
    if (!has && aiIncludePlan) aiIncludePlan.checked = false;
  }

  function resetAiExplain() {
    aiSeq++;
    if (aiExplainOut) aiExplainOut.innerHTML = "";
    if (aiExplainBtn) aiExplainBtn.disabled = false;
    updateAiPlanToggle();
  }

  function renderAiText(text) {
    const lines = String(text || "").split(/\r?\n/);
    const out = [];
    lines.forEach(line => {
      const t = line.trim();
      if (!t) return;
      const bare = t.replace(/^#+\s*/, "").replace(/:$/, "").replace(/^\*\*(.*)\*\*$/, "$1").trim();
      if (AI_HEADINGS.includes(bare)) out.push(`<h4 class="ai-h">${esc(bare)}</h4>`);
      else out.push(`<p>${esc(t)}</p>`);
    });
    return out.join("");
  }

  async function runAiExplain() {
    if (!aiExplainBtn || aiExplainBtn.disabled) return;
    const stock = currentStock;
    if (aiStatus && aiStatus.configured === false) {
      aiExplainOut.innerHTML = `<div class="ai-msg">${esc(AI_NOT_CONFIGURED)}</div>`;
      return;
    }
    const seq = ++aiSeq;
    const includePlan = !!(aiIncludePlan && aiIncludePlan.checked && TradePlanManager.getPlan(stock.symbol));
    aiExplainBtn.disabled = true;
    aiExplainOut.innerHTML = `<div class="perf-loading"><span class="spinner"></span> Claude is reading the data… this can take up to 30 seconds</div>`;
    try {
      const res = await fetch(`/api/stock/${encodeURIComponent(stock.symbol)}/ai-explain`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ includePlan })
      });
      let body = null;
      try { body = await res.json(); } catch (e) { /* non-JSON */ }
      if (seq !== aiSeq || stock !== currentStock) return;
      if (!res.ok || !body || body.success === false) {
        if ((body && body.code === "not_configured") || (res.status === 503 && body && body.code === "not_configured")) {
          if (aiStatus) aiStatus.configured = false;
          aiExplainOut.innerHTML = `<div class="ai-msg">${esc(AI_NOT_CONFIGURED)}</div>`;
        } else {
          aiExplainOut.innerHTML = `<div class="ai-msg ai-msg-error">⚠️ Couldn't get an AI explanation: ${esc((body && body.message) || `HTTP ${res.status}`)}</div>`;
        }
        return;
      }
      const d = body.data || {};
      aiExplainOut.innerHTML = `
        <div class="ai-text">${renderAiText(d.text)}</div>
        <div class="ai-foot">
          ${d.disclaimer ? `<div>${esc(d.disclaimer)}</div>` : ""}
          <div>Based on data as of ${esc(d.asOf || "the last close")}${d.includesPlan ? " · includes your trade plan" : ""}${d.model ? ` · ${esc(d.model)}` : ""}</div>
        </div>`;
    } catch (e) {
      if (seq !== aiSeq) return;
      aiExplainOut.innerHTML = `<div class="ai-msg ai-msg-error">⚠️ Couldn't reach the server for an AI explanation. Please try again.</div>`;
    } finally {
      if (seq === aiSeq) aiExplainBtn.disabled = false;
    }
  }

  // -------------------------------------------------------------------------
  // Chart
  // -------------------------------------------------------------------------
  function setChartStatus(text) {
    if (!chartStatus) return;
    chartStatus.textContent = text || "";
    chartStatus.style.display = text ? "flex" : "none";
  }

  async function loadChart() {
    const stock = currentStock;
    const range = currentTimeframe;
    const token = ++chartSeq;
    setChartStatus("Loading chart…");
    try {
      const hist = await MarketData.history(stock.symbol, range);
      if (token !== chartSeq) return;
      const close = (hist && hist.close) || [];
      if (!close.some(v => v != null)) {
        ChartEngine.destroy();
        setChartStatus(`No price data available for ${range}`);
        legendSma50.style.display = legendSma200.style.display = "none";
        return;
      }
      const ex = MarketHours.exchangeFor(stock);
      const res = ChartEngine.renderChart("stockChartCanvas", { ...hist, range: hist.range || range }, stock, { currency: cur(stock), tz: ex ? ex.tz : undefined });
      legendSma50.style.display = res && res.hasSma50 ? "" : "none";
      legendSma200.style.display = res && res.hasSma200 ? "" : "none";
      setChartStatus("");
    } catch (e) {
      if (token !== chartSeq) return;
      ChartEngine.destroy();
      legendSma50.style.display = legendSma200.style.display = "none";
      setChartStatus("Chart data unavailable");
    }
  }

  // -------------------------------------------------------------------------
  // News
  // -------------------------------------------------------------------------
  async function loadNews(stock, seq) {
    if (!newsFeedList) return;
    newsFeedList.innerHTML = `<div class="news-empty">Loading news…</div>`;
    try {
      const items = await MarketData.news(stock.symbol);
      if (seq !== selectSeq) return;
      const list = (Array.isArray(items) ? items : []).filter(n => n && n.title);
      if (!list.length) {
        newsFeedList.innerHTML = `<div class="news-empty">No recent news found for ${esc(stock.symbol)}.</div>`;
        return;
      }
      newsFeedList.innerHTML = list.map(n => {
        const safeLink = /^https?:\/\//i.test(n.link || "") ? n.link : null;
        const inner = `
          <div class="news-content">
            <div class="news-title">${esc(n.title)}</div>
            <div class="news-meta">
              ${n.publisher ? `<span>${esc(n.publisher)}</span>` : ""}
              ${n.publishedAt ? `<span title="${esc(new Date(n.publishedAt).toLocaleString())}">${esc(Fmt.relTime(n.publishedAt))}</span>` : ""}
            </div>
          </div>
          ${safeLink ? `<span class="news-ext" aria-hidden="true">↗</span>` : ""}`;
        return safeLink
          ? `<a class="news-item news-link" href="${esc(safeLink)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
          : `<div class="news-item">${inner}</div>`;
      }).join("");
    } catch (e) {
      if (seq !== selectSeq) return;
      newsFeedList.innerHTML = `<div class="news-empty">News unavailable right now.</div>`;
    }
  }

  function updateWatchlistButtonState() {
    if (!toggleWatchlistBtn || !watchlistBtnText) return;
    const activeWl = WatchlistManager.getActiveWatchlist();
    const isAdded = activeWl ? activeWl.symbols.includes(currentStock.symbol) : false;
    toggleWatchlistBtn.classList.toggle("btn-primary", isAdded);
    toggleWatchlistBtn.classList.toggle("btn-outline", !isAdded);
    watchlistBtnText.textContent = isAdded ? "Saved in Watchlist ✓" : "Add to Watchlist +";
  }

  // -------------------------------------------------------------------------
  // Save Share to Multi-Watchlists Modal
  // -------------------------------------------------------------------------
  function openSaveToWatchlistsModal(stock = currentStock) {
    const watchlists = WatchlistManager.getWatchlists();
    saveModalStockTitle.textContent = `Save ${stock.symbol} to Watchlists`;
    saveModalStockSubtitle.textContent = `Belongs to ${stock.name}`;
    watchlistsChecklist.innerHTML = watchlists.map(w => {
      const isChecked = w.symbols.includes(stock.symbol);
      return `
        <div class="checklist-item" data-wlid="${esc(w.id)}">
          <div class="checklist-left">
            <input type="checkbox" class="checklist-checkbox" id="chk-${esc(w.id)}" data-wlid="${esc(w.id)}" ${isChecked ? 'checked' : ''}>
            <label for="chk-${esc(w.id)}" class="checklist-name" style="cursor:pointer;">${esc(w.name)}</label>
          </div>
          <span class="checklist-count">${w.symbols.length} shares</span>
        </div>`;
    }).join('');
    saveToWatchlistsModalOverlay.classList.add("active");
    watchlistsChecklist.querySelectorAll(".checklist-item").forEach(row => {
      row.addEventListener("click", (e) => {
        if (e.target.classList.contains("checklist-checkbox") || e.target.tagName === "LABEL") return;
        const chk = row.querySelector(".checklist-checkbox");
        if (chk) chk.checked = !chk.checked;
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
      const stockSymbol = currentStock.symbol;
      document.querySelectorAll(".checklist-checkbox").forEach(chk => {
        const wlId = chk.getAttribute("data-wlid");
        if (chk.checked) WatchlistManager.addSymbolToWatchlist(wlId, stockSymbol);
        else WatchlistManager.removeSymbolFromWatchlist(wlId, stockSymbol);
      });
      renderWatchlistDropdown();
      renderWatchlist();
      updateWatchlistButtonState();
      closeModal();
      showToast(`Updated Watchlists for ${stockSymbol}`, "add");
    });

    inlineCreateWatchlistBtn.addEventListener("click", async () => {
      const name = inlineWatchlistNameInput.value.trim();
      if (!name) return;
      await WatchlistManager.createWatchlist(name, "All", [currentStock.symbol]);
      inlineWatchlistNameInput.value = "";
      openSaveToWatchlistsModal(currentStock);
      renderWatchlistDropdown();
      renderWatchlist();
      showToast(`Created Watchlist "${name}" & saved ${currentStock.symbol}!`, "add");
    });
  }

  // -------------------------------------------------------------------------
  // Create New Watchlist Modal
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

    confirmCreateWatchlistBtn.addEventListener("click", async () => {
      const name = newWatchlistNameInput.value.trim();
      if (!name) return;
      const region = newWatchlistRegionSelect.value;
      await WatchlistManager.createWatchlist(name, region, [currentStock.symbol]);
      closeModal();
      renderWatchlistDropdown();
      renderWatchlist();
      if (activeView === "watchlists") renderWatchlistsHub();
      showToast(`Created new Watchlist "${name}"!`, "add");
    });
  }

  // -------------------------------------------------------------------------
  // Watchlists Hub
  // -------------------------------------------------------------------------
  function renderWatchlistsHub() {
    const watchlists = WatchlistManager.getWatchlists();
    const activeId = WatchlistManager.getActiveWatchlistId();

    watchlistsGrid.innerHTML = watchlists.map(w => {
      const isActive = w.id === activeId;
      return `
        <div class="watchlist-hub-card ${isActive ? 'active' : ''}">
          <div class="hub-card-header">
            <div class="hub-card-title">${esc(w.name)}</div>
            <span class="hub-card-count">${w.symbols.length} shares</span>
          </div>
          <div class="hub-stock-chips">
            ${w.symbols.slice(0, 8).map(sym => `<span class="hub-stock-chip">${esc(sym)}</span>`).join('')}
            ${w.symbols.length > 8 ? `<span class="hub-stock-chip">+${w.symbols.length - 8} more</span>` : ''}
          </div>
          <div class="hub-card-actions">
            <button class="btn btn-sm btn-outline btn-open-hub-wl" data-wlid="${esc(w.id)}">${isActive ? '✓ Active List' : 'Open List ➔'}</button>
            ${!w.isDefault ? `<button class="watch-remove-btn btn-delete-hub-wl" data-wlid="${esc(w.id)}" title="Delete Watchlist">🗑️ Delete</button>` : ''}
          </div>
        </div>`;
    }).join('');

    watchlistsGrid.querySelectorAll(".btn-open-hub-wl").forEach(btn => {
      btn.addEventListener("click", () => {
        WatchlistManager.setActiveWatchlistId(btn.getAttribute("data-wlid"));
        renderWatchlistDropdown();
        renderWatchlist();
        refreshWatchlistQuotes();
        switchView("analyzer");
      });
    });

    watchlistsGrid.querySelectorAll(".btn-delete-hub-wl").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-wlid");
        const wl = watchlists.find(w => w.id === id);
        if (confirm(`Delete watchlist "${wl.name}"?`)) {
          await WatchlistManager.deleteWatchlist(id);
          renderWatchlistDropdown();
          renderWatchlist();
          renderWatchlistsHub();
          showToast(`Deleted watchlist`, "remove");
        }
      });
    });
  }

  // -------------------------------------------------------------------------
  // Custom Ticker Modal (validated against real data) & Search
  // -------------------------------------------------------------------------
  function normalizeTicker(raw, region) {
    let symbol = raw.trim().toUpperCase().replace(/\s+/g, "");
    if (region && region.includes("India") && !symbol.includes(".")) symbol += ".NS";
    return symbol;
  }

  async function validateAndAddTicker(rawInput, region) {
    const raw = rawInput.trim().toUpperCase();
    if (!raw) return false;
    if (!/^[A-Z0-9.^&\-=]{1,20}$/.test(raw.replace(/\s+/g, ""))) {
      showToast("Please enter a ticker symbol (letters, numbers, . - & only)", "error");
      return false;
    }
    let existing = STOCK_DATABASE.find(s => s.symbol === raw || s.name.toUpperCase() === raw);
    const symbol = existing ? existing.symbol : normalizeTicker(raw, region);
    existing = existing || findStock(symbol);

    let data;
    try {
      data = await MarketData.stock(symbol);
    } catch (e) {
      showToast(`No market data found for "${symbol}". Check the ticker and try again.`, "error", 4500);
      return false;
    }
    if (!data || !isNum(data.price)) {
      showToast(`No price data found for "${symbol}" — not added.`, "error", 4500);
      return false;
    }

    const stock = existing || makeStockStub(data.symbol || symbol, data.region || region);
    mergeStockData(stock, data);
    applyQuote(stock, data);
    if (!existing) STOCK_DATABASE.push(stock);
    saveCustomStocks();
    if (totalAnalyzedCount) totalAnalyzedCount.textContent = STOCK_DATABASE.length;

    const activeWl = WatchlistManager.getActiveWatchlist();
    await WatchlistManager.addSymbolToWatchlist(activeWl.id, stock.symbol);
    renderWatchlistDropdown();
    selectStock(stock);
    showToast(`Added ${stock.symbol} to ${activeWl.name}!`, "add");
    return true;
  }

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

    const submit = async () => {
      if (confirmAddTickerBtn.disabled) return;
      const original = confirmAddTickerBtn.textContent;
      confirmAddTickerBtn.disabled = true;
      confirmAddTickerBtn.textContent = "Checking ticker…";
      try {
        const ok = await validateAndAddTicker(customTickerInput.value, customTickerRegion.value);
        if (ok) closeModal();
      } finally {
        confirmAddTickerBtn.disabled = false;
        confirmAddTickerBtn.textContent = original;
      }
    };
    confirmAddTickerBtn.addEventListener("click", submit);
    customTickerInput.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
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
        (s.name || "").toLowerCase().includes(query) ||
        (s.sector || "").toLowerCase().includes(query)
      );
      const activeWl = WatchlistManager.getActiveWatchlist();

      if (matches.length === 0) {
        searchResultsDropdown.innerHTML = `
          <div class="search-result-item" style="flex-direction:column; align-items:flex-start; gap:0.4rem;">
            <div style="color:var(--text-muted); font-size:0.85rem;">No known share matching "${esc(query)}".</div>
            <button class="btn btn-primary" id="quickAddSearchBtn" style="padding:0.35rem 0.75rem; font-size:0.75rem;">
              + Look up "${esc(query.toUpperCase())}" ticker
            </button>
          </div>`;
        const btn = $("quickAddSearchBtn");
        if (btn) {
          btn.addEventListener("click", () => {
            customTickerInput.value = query.toUpperCase();
            addTickerModalOverlay.classList.add("active");
            searchResultsDropdown.classList.remove("active");
          });
        }
      } else {
        searchResultsDropdown.innerHTML = matches.map(s => {
          const inWatchlist = activeWl && activeWl.symbols.includes(s.symbol);
          const isIndia = s.region.includes("India");
          return `
            <div class="search-result-item" data-symbol="${esc(s.symbol)}">
              <div class="sr-left">
                <button class="sr-star-btn ${inWatchlist ? 'active' : ''}" data-star="${esc(s.symbol)}" title="${inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}">${inWatchlist ? '★' : '☆'}</button>
                <span class="sr-flag">${isIndia ? '🇮🇳' : '🌐'}</span>
                <div>
                  <div class="sr-symbol">${esc(s.symbol)}</div>
                  <div class="sr-name">${esc(s.name)}${s.sector ? ` • ${esc(s.sector)}` : ""}</div>
                </div>
              </div>
              <span class="watch-badge growing">${esc(s.exchange || (isIndia ? 'NSE' : 'US'))}</span>
            </div>`;
        }).join('');
      }
      searchResultsDropdown.classList.add("active");

      searchResultsDropdown.querySelectorAll(".search-result-item[data-symbol]").forEach(item => {
        item.addEventListener("click", (ev) => {
          if (ev.target.classList.contains("sr-star-btn")) return;
          const found = findStock(item.getAttribute("data-symbol"));
          if (found) {
            if (activeView !== "analyzer") switchView("analyzer");
            selectStock(found);
            stockSearchInput.value = "";
            searchResultsDropdown.classList.remove("active");
          }
        });
      });

      searchResultsDropdown.querySelectorAll(".sr-star-btn").forEach(star => {
        star.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const symbol = star.getAttribute("data-star");
          WatchlistManager.toggleSymbolInWatchlist(activeWl.id, symbol);
          renderWatchlistDropdown();
          renderWatchlist();
          updateWatchlistButtonState();
          const isNowIn = WatchlistManager.isSymbolInWatchlist(activeWl.id, symbol);
          star.innerHTML = isNowIn ? '★' : '☆';
          star.classList.toggle("active", isNowIn);
          showToast(isNowIn ? `Added ${symbol}` : `Removed ${symbol}`, isNowIn ? "add" : "remove");
          if (isNowIn) refreshWatchlistQuotes();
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
  // Trade Plan (purchased / target sell / next buy / stop-loss) + trader tools
  // -------------------------------------------------------------------------
  const tpInputs = {
    buyPrice: $("tpBuyPrice"),
    quantity: $("tpQuantity"),
    sellPrice: $("tpSellPrice"),
    nextBuyPrice: $("tpNextBuyPrice"),
    stopLoss: $("tpStopLoss"),
    notes: $("tpNotes")
  };
  const tpSummary = $("tpSummary");
  const tpZonePill = $("tpZonePill");
  const tpSaveBtn = $("tpSaveBtn");
  const tpClearBtn = $("tpClearBtn");
  const toolInputs = {
    capital: $("tpCapital"), riskPct: $("tpRiskPct"), avgQty: $("tpAvgQty"),
    brokerage: $("tpBrokerage"), holding: $("tpHolding"), ltcgUsed: $("tpLtcgUsed"),
    mode: $("tpMode"), exchange: $("tpExchange"), dpCharge: $("tpDpCharge")
  };
  const TOOL_SETTINGS_KEY = "sharepulse_trader_tools";

  const numVal = (el) => {
    if (!el) return null;
    const v = String(el.value).trim();
    if (v === "") return null;
    const n = parseFloat(v);
    return isFinite(n) ? n : NaN;
  };

  function readTradePlanForm() {
    return {
      buyPrice: numVal(tpInputs.buyPrice),
      quantity: numVal(tpInputs.quantity),
      sellPrice: numVal(tpInputs.sellPrice),
      nextBuyPrice: numVal(tpInputs.nextBuyPrice),
      stopLoss: numVal(tpInputs.stopLoss),
      notes: tpInputs.notes.value.trim()
    };
  }
  // Treat NaN as "not set" for live calculations
  function cleanPlan(plan) {
    const out = { ...plan };
    ["buyPrice", "quantity", "sellPrice", "nextBuyPrice", "stopLoss"].forEach(k => { if (!isNum(out[k])) out[k] = null; });
    return out;
  }

  function renderTradePlan() {
    if (!tpSummary) return;
    const plan = TradePlanManager.getPlan(currentStock.symbol) || {};
    const c = cur();
    document.querySelectorAll(".tp-cur").forEach(el => el.textContent = `(${Fmt.curSym(c).trim() || c})`);
    tpInputs.buyPrice.value = plan.buyPrice ?? "";
    tpInputs.quantity.value = plan.quantity ?? "";
    tpInputs.sellPrice.value = plan.sellPrice ?? "";
    tpInputs.nextBuyPrice.value = plan.nextBuyPrice ?? "";
    tpInputs.stopLoss.value = plan.stopLoss ?? "";
    tpInputs.notes.value = plan.notes ?? "";
    if (toolInputs.avgQty) toolInputs.avgQty.value = "";
    if (toolInputs.exchange) toolInputs.exchange.value = /\.BO$/i.test(currentStock.symbol) ? "BSE" : "NSE";
    updateChargesFieldVisibility();
    renderTradePlanSummary();
    updateAiPlanToggle();
    if (typeof TradeHistory !== "undefined") TradeHistory.show(currentStock.symbol, { currency: c, price: livePrice() });
  }

  const TP_ZONES = {
    stop: { text: "⛔ Stop-loss hit", cls: "stop" },
    sell: { text: "🎯 Sell target reached", cls: "sell" },
    buy: { text: "🛒 In buy zone", cls: "buy" },
    between: { text: "⏳ Waiting for target", cls: "between" }
  };

  // Recomputed from the form on every keystroke, so you see the numbers before saving.
  function renderTradePlanSummary() {
    if (!tpSummary) return;
    const plan = cleanPlan(readTradePlanForm());
    const price = livePrice();
    const fmtMoney = (v) => money(v);
    const fmtPct = (v) => Fmt.pct(v);
    const cls = Fmt.signCls;
    const ev = TradePlanManager.evaluate(plan, price);
    const hasPlan = TradePlanManager.hasTargets(plan);
    if (typeof TradeHistory !== "undefined") TradeHistory.setPrice(price);

    const zone = ev && ev.zone ? TP_ZONES[ev.zone] : null;
    tpZonePill.textContent = zone ? zone.text : (hasPlan ? (price == null ? "Waiting for live price" : "Purchase recorded") : "No targets set");
    tpZonePill.className = `tp-zone-pill ${zone ? "tp-zone-" + zone.cls : ""}`;

    renderTools(plan, price);

    if (!hasPlan) {
      tpSummary.innerHTML = `<div class="tp-empty">Enter your purchased price, targets and a stop-loss to track this share against your plan. Current price: <strong>${price != null ? fmtMoney(price) : "— (not loaded)"}</strong></div>`;
      return;
    }
    if (price == null) {
      tpSummary.innerHTML = `<div class="tp-empty">Live price not available yet — your plan will be checked against a real quote as soon as one loads.</div>`;
      return;
    }

    const tiles = [];
    tiles.push({ label: "Current Price", value: fmtMoney(price), sub: "Last quote (may be delayed)" });
    if (ev.unrealizedPct != null) {
      tiles.push({
        label: "Gain / Loss Now",
        value: `<span class="${cls(ev.unrealizedPct)}">${fmtPct(ev.unrealizedPct)}</span>`,
        sub: ev.unrealizedAmt != null ? `<span class="${cls(ev.unrealizedAmt)}">${fmtMoney(ev.unrealizedAmt)}</span> before charges` : ""
      });
    }
    if (ev.toSellPct != null) {
      tiles.push({
        label: "To Sell Target",
        value: ev.toSellPct <= 0 ? `<span class="text-success">Reached ✓</span>` : `${fmtPct(ev.toSellPct)} away`,
        sub: ev.targetProfitPct != null
          ? `Profit at target: <span class="${cls(ev.targetProfitPct)}">${fmtPct(ev.targetProfitPct)}${ev.targetProfitAmt != null ? " · " + fmtMoney(ev.targetProfitAmt) : ""}</span>`
          : ""
      });
    }
    if (ev.toNextBuyPct != null) {
      tiles.push({
        label: "To Next Buy Target",
        value: ev.toNextBuyPct >= 0 ? `<span class="text-success">In zone ✓</span>` : `${fmtPct(ev.toNextBuyPct)} away`,
        sub: ev.nextBuyVsCostPct != null
          ? `${ev.nextBuyVsCostPct <= 0 ? "Averages cost down" : "Averages cost up"} (${fmtPct(ev.nextBuyVsCostPct)} vs buy)`
          : ""
      });
    }
    if (ev.toStopPct != null) {
      tiles.push({
        label: "To Stop-loss",
        value: ev.toStopPct >= 0 ? `<span class="text-danger">Hit ⛔</span>` : `${fmtPct(ev.toStopPct)} away`,
        sub: plan.buyPrice ? (() => {
          const pctHit = ((plan.stopLoss - plan.buyPrice) / plan.buyPrice) * 100;
          return `${pctHit < 0 ? "Loss" : "Result"} if hit: <span class="${cls(pctHit)}">${fmtPct(pctHit)}${plan.quantity ? " · " + fmtMoney((plan.stopLoss - plan.buyPrice) * plan.quantity) : ""}</span>`;
        })() : ""
      });
    }
    // Risk : reward from purchased price (or current price if no purchase recorded)
    if (plan.sellPrice != null && plan.stopLoss != null) {
      const entry = plan.buyPrice ?? price;
      const rr = TradeTools.riskReward(entry, plan.sellPrice, plan.stopLoss);
      if (rr && rr.error) {
        tiles.push({ label: "Risk : Reward", value: "—", sub: esc(rr.error) });
      } else if (rr) {
        tiles.push({
          label: "Risk : Reward",
          value: `1 : ${rr.ratio.toFixed(2)} <span class="rr-verdict rr-${rr.cls}">${rr.verdict}</span>`,
          sub: `Risk ${fmtMoney(rr.risk)} to make ${fmtMoney(rr.reward)} per share${plan.buyPrice == null ? " (from current price)" : ""}. ≥2 good · 1–2 okay · &lt;1 poor`
        });
      }
    }

    const points = [
      { key: "stop", label: "Stop", v: plan.stopLoss },
      { key: "nextbuy", label: "Next Buy", v: plan.nextBuyPrice },
      { key: "buy", label: "Bought", v: plan.buyPrice },
      { key: "sell", label: "Sell", v: plan.sellPrice },
      { key: "now", label: "Now", v: price }
    ].filter(p => p.v != null);
    let ladder = "";
    if (points.length >= 2) {
      const min = Math.min(...points.map(p => p.v));
      const max = Math.max(...points.map(p => p.v));
      const span = max - min || 1;
      ladder = `
        <div class="tp-ladder">
          <div class="tp-ladder-track"></div>
          ${points.map(p => `
            <div class="tp-ladder-mark tp-mark-${p.key}" style="left:${((p.v - min) / span) * 100}%">
              <span class="tp-ladder-dot"></span>
              <span class="tp-ladder-label">${p.label}<br>${fmtMoney(p.v)}</span>
            </div>`).join("")}
        </div>`;
    }

    tpSummary.innerHTML = `
      ${ev.zone === "stop" ? `<div class="tp-stop-banner">⛔ Stop-loss hit: price ${fmtMoney(price)} is at or below your stop-loss ${fmtMoney(plan.stopLoss)}.</div>` : ""}
      <div class="tp-tiles">
        ${tiles.map(t => `
          <div class="tp-tile">
            <span class="m-label">${t.label}</span>
            <span class="tp-tile-val">${t.value}</span>
            ${t.sub ? `<span class="tp-tile-sub">${t.sub}</span>` : ""}
          </div>`).join("")}
      </div>
      ${ladder}`;
  }

  function outRows(rows) {
    return `<div class="tool-rows">${rows.map(([l, v, extra]) =>
      `<div class="tool-row ${extra || ""}"><span>${l}</span><strong>${v}</strong></div>`).join("")}</div>`;
  }
  const toolMsg = (m) => `<div class="tool-msg">${esc(m)}</div>`;

  function renderTools(plan, price) {
    const sizeOut = $("tpSizeOut"), avgOut = $("tpAvgOut"), chOut = $("tpChargesOut");
    if (!sizeOut) return;
    const c = cur();
    const isIndia = c === "INR";
    const m = (v) => money(v);

    // Position size
    const entry = plan.nextBuyPrice ?? price;
    const ps = TradeTools.positionSize(numVal(toolInputs.capital), numVal(toolInputs.riskPct), entry, plan.stopLoss);
    if (ps.error) {
      sizeOut.innerHTML = toolMsg(entry == null && !ps.error.startsWith("Enter") ? "Entry price unavailable — set a next target buy price or wait for a live quote" : ps.error);
    } else {
      sizeOut.innerHTML = outRows([
        ["Entry used", `${m(entry)} <small>(${plan.nextBuyPrice != null ? "next target buy" : "current price"})</small>`],
        ["Risk per share (entry − stop)", m(ps.riskPerShare)],
        ["Max loss allowed", m(ps.maxRiskAmt)],
        ["Max shares", `${ps.shares.toLocaleString()}`, "tool-row-key"],
        ["Amount to invest", m(ps.amount), "tool-row-key"],
        ["Loss if stop-loss hits", m(ps.riskIfStopped)]
      ]) + (ps.cappedByCapital ? toolMsg("Limited by your capital, not by risk.") : "") +
        toolMsg("Excludes charges and slippage; gaps can open below your stop.");
    }

    // Average down
    const ad = TradeTools.averageDown(plan.buyPrice, plan.quantity, numVal(toolInputs.avgQty), plan.nextBuyPrice);
    if (ad.error) {
      avgOut.innerHTML = toolMsg(ad.error);
    } else {
      const bpo = numVal(toolInputs.brokerage);
      const be = TradeTools.breakEvenPrice(
        [{ price: plan.buyPrice, qty: plan.quantity }, { price: plan.nextBuyPrice, qty: numVal(toolInputs.avgQty) }],
        { isIndia, brokeragePerOrder: isNum(bpo) ? bpo : 0, exchange: toolInputs.exchange ? toolInputs.exchange.value : "NSE", dpCharge: dpChargeValue() });
      avgOut.innerHTML = outRows([
        ["Extra investment", m(ad.extraCost)],
        ["New quantity", ad.newQty.toLocaleString()],
        ["New average cost", `${m(ad.newAvg)} <small class="${Fmt.signCls(-ad.changePct)}">(${Fmt.pct(ad.changePct)} vs ${m(plan.buyPrice)})</small>`, "tool-row-key"],
        ["New break-even (after charges)", `${m(be)}${price != null ? ` <small>(${Fmt.pct(((be - price) / price) * 100)} from now)</small>` : ""}`, "tool-row-key"]
      ]) + toolMsg(`Break-even assumes delivery trades and the charges settings in the Charges & tax tab. If I buy ${numVal(toolInputs.avgQty)} more at ${m(plan.nextBuyPrice)}, my average cost becomes ${m(ad.newAvg)}. Averaging down increases your exposure to a falling share.`);
    }

    // Charges & tax
    const bpo = numVal(toolInputs.brokerage);
    const out = TradeTools.tradeOutcome(plan.buyPrice, plan.sellPrice, plan.quantity, {
      isIndia,
      brokeragePerOrder: isNum(bpo) ? bpo : 0,
      holding: toolInputs.holding ? toolInputs.holding.value : "short",
      ltcgUsed: numVal(toolInputs.ltcgUsed),
      exchange: toolInputs.exchange ? toolInputs.exchange.value : "NSE",
      mode: toolInputs.mode ? toolInputs.mode.value : "delivery",
      dpCharge: dpChargeValue()
    });
    if (out.error) {
      chOut.innerHTML = toolMsg(`${out.error} in the plan above to estimate charges and tax.`);
    } else if (!out.isIndia) {
      chOut.innerHTML = outRows([
        ["Gross profit", `<span class="${Fmt.signCls(out.gross)}">${m(out.gross)}</span>`],
        ["Brokerage (buy + sell)", m(out.charges.brokerage)],
        ["Net after brokerage", `<span class="${Fmt.signCls(out.net)}">${m(out.net)}</span>`, "tool-row-key"]
      ]) + toolMsg("Taxes and regulatory fees vary by country and account — not included. Approximate — verify with your broker.");
    } else {
      const ch = out.charges;
      const exch = toolInputs.exchange ? toolInputs.exchange.value : "NSE";
      const txnPct = `${(ch.txnRate * 100).toFixed(5).replace(/0+$/, "")}%`;
      const common = [
        ["Buy value → Sell value", `${m(out.buyValue)} → ${m(out.sellValue)}`],
        ["Gross profit", `<span class="${Fmt.signCls(out.gross)}">${m(out.gross)}</span>`]
      ];
      if (out.intraday) {
        chOut.innerHTML = outRows(common.concat([
          ["Brokerage (min(0.03%, ₹20) × 2 orders)", m(ch.brokerage)],
          ["STT (0.025% on sell)", m(ch.stt)],
          [`Exchange txn (${exch} ${txnPct})`, m(ch.txn)],
          ["SEBI fee (₹10/crore)", m(ch.sebi)],
          ["Stamp duty (0.003% on buy)", m(ch.stamp)],
          ["GST (18% on brokerage + exchange + SEBI)", m(ch.gst)],
          ["Total charges", m(out.totalCharges), "tool-row-key"],
          ["Profit after charges, before tax", `<span class="${Fmt.signCls(out.net)}">${m(out.net)}</span>`, "tool-row-key"]
        ])) + toolMsg("Intraday profit is speculative business income, taxed at your income-tax slab rate — tax not computed here. Approximate — verify with your broker. Rates as of Dec 2026.");
      } else {
        const isLong = toolInputs.holding && toolInputs.holding.value === "long";
        const holdLabel = isLong ? "LTCG 12.5% + 4% cess = 13%" : "STCG 20% + 4% cess = 20.8%";
        chOut.innerHTML = outRows(common.concat([
          ["Brokerage (2 orders)", m(ch.brokerage)],
          ["STT (0.1% on buy + 0.1% on sell)", m(ch.stt)],
          [`Exchange txn (${exch} ${txnPct})`, m(ch.txn)],
          ["SEBI fee (₹10/crore)", m(ch.sebi)],
          ["Stamp duty (0.015% on buy)", m(ch.stamp)],
          ["GST (18% on brokerage + exchange + SEBI)", m(ch.gst)],
          ["DP charge (per scrip, per sell day)", m(ch.dp)],
          ["Total charges", m(out.totalCharges), "tool-row-key"],
          [`Tax (${holdLabel}${out.exemptionApplied > 0 ? `; ${m(out.exemptionApplied)} exempt` : ""})`, m(out.tax)],
          ["Net profit after charges & tax", `<span class="${Fmt.signCls(out.net)}">${m(out.net)}</span>`, "tool-row-key"]
        ])) + toolMsg("Approximate — verify with your broker. Rates as of Dec 2026. Held 12 months or less is short-term; more than 12 months is long-term (₹1.25 lakh LTCG exemption per financial year, no indexation). Includes 4% cess; surcharge for high incomes is not included. STT is not deductible; losses can offset other gains.");
      }
    }
  }

  function dpChargeValue() {
    const v = numVal(toolInputs.dpCharge);
    return isNum(v) && v >= 0 ? v : TradeTools.INDIA.defaultDp;
  }

  function updateChargesFieldVisibility() {
    const isIndia = cur() === "INR";
    const intraday = isIndia && toolInputs.mode && toolInputs.mode.value === "intraday";
    document.querySelectorAll(".tp-india-only").forEach(el => el.style.display = isIndia ? "" : "none");
    document.querySelectorAll(".tp-delivery-only").forEach(el => el.style.display = isIndia && !intraday ? "" : "none");
    document.querySelectorAll(".tp-brokerage-field").forEach(el => el.style.display = intraday ? "none" : "");
  }

  function loadToolSettings() {
    const s = lsGet(TOOL_SETTINGS_KEY, {}) || {};
    if (isNum(s.capital)) toolInputs.capital.value = s.capital;
    if (isNum(s.riskPct)) toolInputs.riskPct.value = s.riskPct;
    if (isNum(s.brokerage)) toolInputs.brokerage.value = s.brokerage;
    if (s.holding === "long" || s.holding === "short") toolInputs.holding.value = s.holding;
    if (s.mode === "delivery" || s.mode === "intraday") toolInputs.mode.value = s.mode;
    if (isNum(s.dpCharge)) toolInputs.dpCharge.value = s.dpCharge;
    const details = $("tpTools");
    if (details && s.toolsOpen) details.open = true;
    if (s.tab) activateToolTab(s.tab);
  }
  function saveToolSettings() {
    const details = $("tpTools");
    const activeTab = document.querySelector(".tp-tool-tab.active");
    const v = (x) => { const n = numVal(x); return isNum(n) ? n : null; };
    lsSet(TOOL_SETTINGS_KEY, {
      capital: v(toolInputs.capital), riskPct: v(toolInputs.riskPct), brokerage: v(toolInputs.brokerage),
      holding: toolInputs.holding.value, mode: toolInputs.mode.value, dpCharge: v(toolInputs.dpCharge),
      toolsOpen: details ? details.open : false,
      tab: activeTab ? activeTab.getAttribute("data-tool") : "size"
    });
  }
  function activateToolTab(name) {
    document.querySelectorAll(".tp-tool-tab").forEach(t => t.classList.toggle("active", t.getAttribute("data-tool") === name));
    document.querySelectorAll(".tp-tool-panel").forEach(p => p.classList.toggle("active", p.getAttribute("data-panel") === name));
  }

  function setupTradePlan() {
    if (!tpSaveBtn) return;
    Object.values(tpInputs).forEach(el => el.addEventListener("input", renderTradePlanSummary));
    Object.values(toolInputs).forEach(el => {
      if (!el) return;
      el.addEventListener("input", () => { renderTradePlanSummary(); saveToolSettings(); });
      el.addEventListener("change", () => { updateChargesFieldVisibility(); renderTradePlanSummary(); saveToolSettings(); });
    });
    document.querySelectorAll(".tp-tool-tab").forEach(tab => {
      tab.addEventListener("click", () => { activateToolTab(tab.getAttribute("data-tool")); saveToolSettings(); });
    });
    const details = $("tpTools");
    if (details) details.addEventListener("toggle", saveToolSettings);
    if (tpAlertsBtn) tpAlertsBtn.addEventListener("click", toggleAlerts);
    loadToolSettings();
    renderAlertsStatus();

    tpSaveBtn.addEventListener("click", async () => {
      const plan = readTradePlanForm();
      const numeric = [plan.buyPrice, plan.quantity, plan.sellPrice, plan.nextBuyPrice, plan.stopLoss];
      if (numeric.some(v => v != null && (isNaN(v) || v < 0))) {
        showToast("Please enter valid positive numbers", "error");
        return;
      }
      if (plan.stopLoss != null && plan.buyPrice != null && plan.stopLoss >= plan.buyPrice) {
        showToast("Note: your stop-loss is at or above your purchased price", "info", 4000);
      }
      try {
        const saved = await TradePlanManager.savePlan(currentStock.symbol, plan);
        if (plan.stopLoss != null && saved && !("stopLoss" in saved)) {
          showToast("Plan saved, but the server didn't store the stop-loss (backend update pending)", "error", 5000);
        } else {
          showToast(`Saved trade plan for ${currentStock.symbol}`, "add");
        }
        renderTradePlanSummary();
        updateAiPlanToggle();
        renderWatchlist();
        refreshWatchlistQuotes();
        checkAlerts([currentStock.symbol]);
      } catch (e) {
        showToast(`Could not save plan: ${e.message}`, "error");
      }
    });

    tpClearBtn.addEventListener("click", async () => {
      if (!TradePlanManager.getPlan(currentStock.symbol)) {
        renderTradePlan();
        return;
      }
      if (!confirm(`Clear the trade plan for ${currentStock.symbol}?`)) return;
      await TradePlanManager.deletePlan(currentStock.symbol);
      renderTradePlan();
      renderWatchlist();
      showToast(`Cleared trade plan for ${currentStock.symbol}`, "remove");
    });
  }

  // -------------------------------------------------------------------------
  // Analysis Report Modal (real data only)
  // -------------------------------------------------------------------------
  function buildReportHtml(a) {
    const c = cur();
    const ind = a.indicators || {};
    const score = a.score || {};
    const pr = a.probabilityRange;
    const bt = a.backtest;
    const f = a.fundamentals;
    const sections = [];

    sections.push(`<div class="report-disclaimer">This report summarises real historical price data and reported fundamentals as of <strong>${esc(a.asOf || "the last close")}</strong>. It is not a forecast and not investment advice.</div>`);

    // Score
    const comps = Array.isArray(score.components) ? score.components : [];
    sections.push(`
      <div>
        <div class="report-section-title">📊 Technical score: ${isNum(score.value) ? Math.round(score.value) : "—"}/100 · ${esc(score.label || "—")}</div>
        ${comps.length ? `<table class="report-table">
          <thead><tr><th>Component</th><th>Points</th><th>Why</th></tr></thead>
          <tbody>${comps.map(cp => `<tr><td>${esc(cp.label)}</td><td>${Fmt.num(cp.points, 0)} / ${Fmt.num(cp.max, 0)}</td><td>${esc(cp.reason || "")}</td></tr>`).join("")}</tbody>
        </table>` : `<p class="report-p">Score breakdown unavailable.</p>`}
      </div>`);

    // Signals
    if (Array.isArray(a.signals) && a.signals.length) {
      const icon = { bullish: "▲", bearish: "▼", neutral: "•" };
      sections.push(`
        <div>
          <div class="report-section-title">🧭 Signals</div>
          <ul class="report-list">${a.signals.map(sg => `<li class="sig-${esc(sg.state)}"><strong>${icon[sg.state] || "•"} ${esc(sg.name)}</strong>${sg.detail ? ` — ${esc(sg.detail)}` : ""}</li>`).join("")}</ul>
        </div>`);
    }

    // Performance
    if (a.performance) {
      const p = a.performance;
      const r = p.returns || {}, br = (p.benchmark && p.benchmark.returns) || {}, op = p.outperformance || {};
      sections.push(`
        <div>
          <div class="report-section-title">📈 Performance vs ${esc((p.benchmark && p.benchmark.name) || "benchmark")}</div>
          <div class="perf-table-wrap"><table class="report-table">
            <thead><tr><th></th>${PERF_KEYS.map(k => `<th>${k}</th>`).join("")}</tr></thead>
            <tbody>
              <tr><td>${esc(currentStock.symbol)}</td>${PERF_KEYS.map(k => `<td class="${Fmt.signCls(r[k])}">${Fmt.pct(r[k], 1)}</td>`).join("")}</tr>
              <tr><td>${esc((p.benchmark && p.benchmark.name) || "Benchmark")}</td>${PERF_KEYS.map(k => `<td>${Fmt.pct(br[k], 1)}</td>`).join("")}</tr>
              <tr><td>Difference (pts)</td>${PERF_KEYS.map(k => `<td class="${Fmt.signCls(op[k])}">${isNum(op[k]) ? (op[k] > 0 ? "+" : "") + op[k].toFixed(1) : "—"}</td>`).join("")}</tr>
            </tbody>
          </table></div>
          <p class="report-p">3Y CAGR ${Fmt.pct(p.annualizedReturn3Y, 1)} · 5Y CAGR ${Fmt.pct(p.annualizedReturn5Y, 1)} · 1Y max drawdown ${isNum(p.maxDrawdown1YPct) ? "-" + Math.abs(p.maxDrawdown1YPct).toFixed(1) + "%" : "—"} · best month ${Fmt.pct(p.bestMonthPct, 1)} · worst month ${Fmt.pct(p.worstMonthPct, 1)} · positive months ${Fmt.pct(p.positiveMonthsPct, 0, false)}</p>
        </div>`);
    }

    // Probability range
    if (pr && [pr.low68, pr.high68, pr.low90, pr.high90].every(isNum)) {
      const vol = isNum(ind.volatilityAnnualPct) ? ` (annualised volatility ${ind.volatilityAnnualPct.toFixed(1)}%)` : "";
      sections.push(`
        <div>
          <div class="report-section-title">📏 ${pr.days || 30}-day likely range</div>
          <div class="report-range-note">Likely range based on past volatility — not a forecast</div>
          ${rangeBarHtml(pr, livePrice() ?? a.price, c)}
          <p class="report-p">If the share keeps moving the way it has in the past${vol}, about 2 in 3 similar ${pr.days || 30}-day periods would end between <strong>${Fmt.money(pr.low68, c)}</strong> and <strong>${Fmt.money(pr.high68, c)}</strong>, and about 9 in 10 between <strong>${Fmt.money(pr.low90, c)}</strong> and <strong>${Fmt.money(pr.high90, c)}</strong>. Results, news or market shocks can push the price outside this range. Basis: ${esc(pr.basis || "historical volatility")}.</p>
        </div>`);
    } else {
      sections.push(`<div><div class="report-section-title">📏 Likely range</div><p class="report-p">Data unavailable.</p></div>`);
    }

    // Backtest
    if (bt && isNum(bt.strategyReturnPct)) {
      sections.push(`
        <div>
          <div class="report-section-title">🔁 Backtest: ${esc(bt.strategy || "Hold while price > 50-day average")}</div>
          <table class="report-table">
            <thead><tr><th></th><th>Strategy</th><th>Buy &amp; hold</th></tr></thead>
            <tbody>
              <tr><td>Total return</td><td class="${Fmt.signCls(bt.strategyReturnPct)}">${Fmt.pct(bt.strategyReturnPct, 1)}</td><td class="${Fmt.signCls(bt.buyHoldReturnPct)}">${Fmt.pct(bt.buyHoldReturnPct, 1)}</td></tr>
              <tr><td>Worst peak-to-trough fall</td><td>${isNum(bt.maxDrawdownPct) ? "-" + Math.abs(bt.maxDrawdownPct).toFixed(1) + "%" : "—"}</td><td>${isNum(bt.buyHoldMaxDrawdownPct) ? "-" + Math.abs(bt.buyHoldMaxDrawdownPct).toFixed(1) + "%" : "—"}</td></tr>
              <tr><td>Trades / win rate</td><td>${isNum(bt.trades) ? bt.trades : "—"} trades · ${Fmt.pct(bt.winRatePct, 0, false)} winners</td><td>1 trade</td></tr>
            </tbody>
          </table>
          <p class="report-p">From ${esc(bt.startDate || "?")} to ${esc(bt.endDate || "?")}, ${backtestSentence(bt) ? esc(backtestSentence(bt).replace(/^Following/, "following")) : ""} Backtests ignore charges, taxes and slippage, and past results don't guarantee future returns.</p>
        </div>`);
    } else {
      sections.push(`<div><div class="report-section-title">🔁 Backtest</div><p class="report-p">Data unavailable.</p></div>`);
    }

    // Fundamentals
    if (f) {
      sections.push(`
        <div>
          <div class="report-section-title">🏢 Fundamentals${f.sector ? ` · ${esc(f.sector)}` : ""}${f.industry ? ` / ${esc(f.industry)}` : ""}</div>
          <table class="report-table report-table-2col"><tbody>
            ${fundamentalsRows(f, c).map(([l, v]) => `<tr><td>${esc(l)}</td><td>${esc(v)}</td></tr>`).join("")}
          </tbody></table>
        </div>`);
    }

    // Key indicators
    sections.push(`
      <div>
        <div class="report-section-title">🔧 Key indicators</div>
        <p class="report-p">Price ${Fmt.money(a.price, c)} · RSI(14) ${Fmt.num(ind.rsi14, 1)} · SMA20 ${Fmt.money(ind.sma20, c)} · SMA50 ${Fmt.money(ind.sma50, c)} · SMA200 ${Fmt.money(ind.sma200, c)} · MACD ${Fmt.num(ind.macd)} (signal ${Fmt.num(ind.macdSignal)}) · 52-week ${Fmt.money(ind.low52, c)} – ${Fmt.money(ind.high52, c)} · Returns 1M ${Fmt.pct(ind.return1M, 1)}, 6M ${Fmt.pct(ind.return6M, 1)}, 1Y ${Fmt.pct(ind.return1Y, 1)}</p>
      </div>`);

    return sections.join("");
  }

  function setupAiModal() {
    if (!openAiAnalysisBtn) return;
    openAiAnalysisBtn.addEventListener("click", async () => {
      const stock = currentStock;
      aiModalTitle.textContent = `Analysis Report — ${stock.symbol}`;
      aiModalSubtitle.textContent = `${stock.name} · based on real historical data`;
      aiModalBody.innerHTML = `<div class="perf-loading"><span class="spinner"></span> Loading analysis…</div>`;
      aiModalOverlay.classList.add("active");
      try {
        const a = await fetchAnalysis(stock.symbol);
        if (stock !== currentStock) return;
        aiModalBody.innerHTML = buildReportHtml(a);
      } catch (e) {
        if (stock !== currentStock) return;
        aiModalBody.innerHTML = `<div class="perf-error">⚠️ Analysis data unavailable for ${esc(stock.symbol)} (${esc(e.message)}).</div>`;
      }
    });

    const closeModal = () => aiModalOverlay.classList.remove("active");
    if (closeAiModalBtn) closeAiModalBtn.addEventListener("click", closeModal);
    if (closeModalFooterBtn) closeModalFooterBtn.addEventListener("click", closeModal);
    if (aiModalOverlay) {
      aiModalOverlay.addEventListener("click", (e) => { if (e.target === aiModalOverlay) closeModal(); });
    }
    if (printReportBtn) printReportBtn.addEventListener("click", () => window.print());
  }

  // -------------------------------------------------------------------------
  // Event Listeners
  // -------------------------------------------------------------------------
  function setupEventListeners() {
    navTabs.forEach(tab => tab.addEventListener("click", () => switchView(tab.getAttribute("data-view"))));

    if (activeWatchlistSelect) {
      activeWatchlistSelect.addEventListener("change", (e) => {
        WatchlistManager.setActiveWatchlistId(e.target.value);
        renderWatchlistDropdown();
        renderWatchlist();
        updateWatchlistButtonState();
        refreshWatchlistQuotes();
      });
    }

    if (renameCurrentListBtn) {
      renameCurrentListBtn.addEventListener("click", async () => {
        const activeWl = WatchlistManager.getActiveWatchlist();
        const newName = prompt(`Rename watchlist "${activeWl.name}":`, activeWl.name);
        if (newName && newName.trim()) {
          await WatchlistManager.renameWatchlist(activeWl.id, newName.trim());
          renderWatchlistDropdown();
          renderWatchlist();
          showToast(`Renamed watchlist to "${newName.trim()}"`, "info");
        }
      });
    }

    if (deleteCurrentListBtn) {
      deleteCurrentListBtn.addEventListener("click", async () => {
        const activeWl = WatchlistManager.getActiveWatchlist();
        if (activeWl.isDefault) {
          alert("Default watchlist cannot be deleted.");
          return;
        }
        if (confirm(`Are you sure you want to delete "${activeWl.name}"?`)) {
          await WatchlistManager.deleteWatchlist(activeWl.id);
          renderWatchlistDropdown();
          renderWatchlist();
          refreshWatchlistQuotes();
          showToast(`Deleted watchlist`, "remove");
        }
      });
    }

    if (toggleWatchlistBtn) toggleWatchlistBtn.addEventListener("click", () => openSaveToWatchlistsModal(currentStock));

    document.querySelectorAll(".market-filter-tabs .tab-btn").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".market-filter-tabs .tab-btn").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        currentWatchlistFilter = tab.getAttribute("data-tab");
        renderWatchlist();
      });
    });

    document.querySelectorAll("#timeframeButtons .tf-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#timeframeButtons .tf-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentTimeframe = btn.getAttribute("data-tf");
        loadChart();
      });
    });

    if (aiExplainBtn) aiExplainBtn.addEventListener("click", runAiExplain);
    setupSearch();
    setupTradePlan();
    setupAiModal();
    setupCreateWatchlistModal();
    setupMultiWatchlistsModal();
    setupCustomTickerModal();
  }

  // -------------------------------------------------------------------------
  // Preset chips
  // -------------------------------------------------------------------------
  function renderPresetChips() {
    if (!presetChips) return;
    presetChips.innerHTML = STOCK_DATABASE.filter(s => s.preset).map(s => `
      <span class="chip" data-symbol="${esc(s.symbol)}">${esc(s.symbol)}</span>`).join('');

    presetChips.querySelectorAll(".chip").forEach(chip => {
      chip.addEventListener("click", () => {
        const found = findStock(chip.getAttribute("data-symbol"));
        if (!found) return;
        const activeWl = WatchlistManager.getActiveWatchlist();
        WatchlistManager.addSymbolToWatchlist(activeWl.id, found.symbol);
        renderWatchlistDropdown();
        if (activeView !== "analyzer") switchView("analyzer");
        selectStock(found);
        refreshWatchlistQuotes();
        showToast(`Added ${found.symbol} to ${activeWl.name}!`, "add");
      });
    });
  }

  initApp();
});
