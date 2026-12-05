/**
 * SharePulse - Market News view.
 * Market headlines from public RSS feeds, per-share headlines and historical-volatility
 * scenario ranges for any of the user's watchlists, plus an optional Claude outlook.
 * Watchlists are fetched fresh every time the view opens, so new lists/shares appear automatically.
 * All external text is escaped; links must be http(s) and open in a new tab.
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const view = $("newsView");
  const openBtn = $("newsBtn");
  if (!view || !openBtn || typeof Fmt === "undefined") return;

  const esc = Fmt.esc;
  const backBtn = $("newsBackBtn");
  const wlSelect = $("newsWatchlistSelect");
  const refreshBtn = $("newsRefreshBtn");
  const regionTabs = $("newsRegionTabs");
  const marketList = $("newsMarketList");
  const sharesEl = $("newsShares");
  const sharesTitle = $("newsSharesTitle");
  const sharesNote = $("newsSharesNote");
  const sourcesEl = $("newsSources");
  const aiBtn = $("newsAiBtn");
  const aiOut = $("newsAiOut");

  const AI_NOT_CONFIGURED = "AI not configured — set ANTHROPIC_API_KEY on the server to enable the AI market outlook. Headlines and scenario ranges on this page still work without it.";
  let region = "All";
  let marketSeq = 0, sharesSeq = 0, aiSeq = 0;
  let lastSymbols = [];
  let lastFocus = null;

  async function getJSON(url, opts) {
    const res = await fetch(url, Object.assign({ credentials: "same-origin" }, opts || {}));
    let body = null;
    try { body = await res.json(); } catch (e) { /* non-JSON */ }
    if (!res.ok || !body || body.success === false) {
      const err = new Error((body && body.message) || `Request failed (HTTP ${res.status})`);
      err.status = res.status;
      err.code = body && body.code;
      throw err;
    }
    return body.data !== undefined ? body.data : body;
  }

  const safeHref = (u) => (/^https?:\/\//i.test(String(u || "")) ? esc(u) : null);
  const loading = (text) => `<div class="perf-loading"><span class="spinner"></span> ${esc(text)}</div>`;
  const errorBox = (text) => `<div class="ai-msg ai-msg-error">⚠️ ${esc(text)}</div>`;

  function headlineItem(h) {
    const href = safeHref(h.link);
    const title = esc(h.title || "");
    const when = h.publishedAt ? Fmt.relTime(h.publishedAt) : "";
    const meta = [h.source ? esc(h.source) : "", when ? esc(when) : ""].filter(Boolean).join(" · ");
    return `<li class="news-hl">
      ${href ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${title}</a>` : `<span>${title}</span>`}
      ${meta ? `<div class="news-hl-meta">${meta}</div>` : ""}
      ${h.summary ? `<div class="news-hl-sum">${esc(h.summary)}</div>` : ""}
    </li>`;
  }

  // ---------------------------------------------------------------- watchlists
  async function loadWatchlists() {
    let lists = [];
    try {
      const res = await fetch("/api/watchlists", { credentials: "same-origin" });
      if (res.ok) lists = await res.json();
    } catch (e) { /* handled below */ }
    if (!Array.isArray(lists)) lists = [];
    const current = wlSelect.value
      || (typeof WatchlistManager !== "undefined" && WatchlistManager.getActiveWatchlistId && WatchlistManager.getActiveWatchlistId())
      || "";
    wlSelect.innerHTML = lists.length
      ? lists.map(w => `<option value="${esc(w.id)}">${esc(w.name)} (${(w.symbols || []).length})</option>`).join("")
      : `<option value="">No watchlists</option>`;
    if (lists.some(w => w.id === current)) wlSelect.value = current;
    return lists;
  }

  // ---------------------------------------------------------------- market headlines
  async function loadMarket() {
    const seq = ++marketSeq;
    marketList.innerHTML = loading("Loading headlines from news feeds…");
    try {
      const d = await getJSON(`/api/news/market?region=${encodeURIComponent(region)}&limit=60`);
      if (seq !== marketSeq) return;
      const hl = d.headlines || [];
      marketList.innerHTML = hl.length
        ? `<ul class="news-hl-list">${hl.map(headlineItem).join("")}</ul>`
        : `<div class="tp-empty">No recent headlines from the ${esc(region === "All" ? "" : region + " ")}feeds right now.</div>`;
      renderSources(d.sources);
    } catch (e) {
      if (seq !== marketSeq) return;
      marketList.innerHTML = errorBox(`Couldn't load market headlines: ${e.message}`);
    }
  }

  function renderSources(src) {
    if (!src) return;
    const failed = (src.feeds || []).filter(f => !f.ok);
    sourcesEl.innerHTML = `
      <div>Sources: ${esc(src.ok)} of ${esc(src.total)} public news feeds loaded${src.fetchedAt ? ` · updated ${esc(Fmt.relTime(src.fetchedAt))}` : ""}. Headlines link to the original publisher. Full reference list: docs/market-news-sources.md in the project.</div>
      ${failed.length ? `<details><summary>${failed.length} feed${failed.length > 1 ? "s" : ""} unavailable</summary><ul>${failed.map(f => `<li>${esc(f.name)} — ${esc(f.error || "error")}</li>`).join("")}</ul></details>` : ""}`;
  }

  // ---------------------------------------------------------------- shares
  function scenarioTable(sh) {
    const sc = sh.scenarios || {};
    const rows = sc.horizons || [];
    if (!rows.length) return `<div class="tp-empty">Scenario ranges unavailable (not enough price history).</div>`;
    const cur = Fmt.currencyOf(sh);
    const cell = (v, p) => `${esc(Fmt.money(v, cur))}${Fmt.isNum(p) ? `<span class="news-sc-pct ${Fmt.signCls(p)}">${esc(Fmt.pct(p, 1))}</span>` : ""}`;
    return `<div class="news-sc-wrap"><table class="news-sc">
      <thead><tr><th>Horizon</th><th>Bear</th><th>Base</th><th>Bull</th></tr></thead>
      <tbody>${rows.map(h => `<tr><td>${esc(h.label)}</td><td>${cell(h.bear, h.bearPct)}</td><td>${esc(Fmt.money(h.base, cur))}</td><td>${cell(h.bull, h.bullPct)}</td></tr>`).join("")}</tbody>
    </table></div>
    <div class="news-sc-note">Historical volatility (${esc(Fmt.num(sc.volatilityAnnualPct, 1))}% a year), not a forecast. Bear/Bull = about 68% range; base = today's price (no drift assumed).</div>`;
  }

  function shareCard(sh) {
    const cur = Fmt.currencyOf(sh);
    const hl = sh.headlines || [];
    const score = sh.score && Fmt.isNum(sh.score.value) ? `<span class="news-score" title="Trend score (0–100), not a recommendation">Score ${esc(sh.score.value)} · ${esc(sh.score.label || "")}</span>` : "";
    return `<article class="card news-share">
      <div class="news-share-head">
        <div class="news-share-name">
          <strong>${esc(sh.name || sh.symbol)}</strong>
          <span class="news-sym">${esc(sh.symbol)}</span>
        </div>
        <div class="news-share-price">${esc(Fmt.money(sh.price, cur))}${sh.asOf ? `<span class="news-muted"> · close ${esc(sh.asOf)}</span>` : ""}</div>
      </div>
      ${score}
      <div class="news-share-sub">Latest headlines</div>
      ${hl.length ? `<ul class="news-hl-list compact">${hl.slice(0, 6).map(headlineItem).join("")}</ul>`
                  : `<div class="tp-empty">No recent company-specific headlines found.</div>`}
      <div class="news-share-sub">Scenario ranges</div>
      ${scenarioTable(sh)}
    </article>`;
  }

  async function loadShares() {
    const id = wlSelect.value;
    const seq = ++sharesSeq;
    aiOut.innerHTML = "";
    if (!id) {
      sharesEl.innerHTML = `<div class="tp-empty">Create a watchlist to see news for your shares.</div>`;
      sharesTitle.textContent = "Your shares";
      sharesNote.textContent = "";
      return;
    }
    sharesEl.innerHTML = loading("Loading news and scenario ranges for each share… the first load can take a little while");
    try {
      const d = await getJSON(`/api/news/watchlist/${encodeURIComponent(id)}`);
      if (seq !== sharesSeq) return;
      lastSymbols = d.symbols || [];
      sharesTitle.textContent = (d.watchlist && d.watchlist.name) || "Your shares";
      sharesNote.textContent = `${lastSymbols.length} share${lastSymbols.length === 1 ? "" : "s"}${d.truncated ? ` (only the first ${d.maxSymbols} are shown)` : ""}`;
      const shares = d.shares || [];
      sharesEl.innerHTML = shares.length ? shares.map(shareCard).join("")
        : `<div class="tp-empty">This watchlist has no shares yet. Add some from the sidebar and they will appear here.</div>`;
    } catch (e) {
      if (seq !== sharesSeq) return;
      sharesEl.innerHTML = errorBox(e.status === 404 ? "Watchlist not found." : `Couldn't load share news: ${e.message}`);
    }
  }

  // ---------------------------------------------------------------- AI outlook
  const LABELS = ["News tone", "Key drivers", "Scenarios", "What to watch", "1–2 weeks", "1-2 weeks", "1 month", "3–6 months", "3-6 months", "1 year+"];

  function renderOutlook(text) {
    const symbols = lastSymbols.map(s => s.toUpperCase());
    return String(text || "").split(/\r?\n/).map(line => {
      const t = line.trim().replace(/^#+\s*/, "").replace(/^\*\*(.*)\*\*$/, "$1");
      if (!t) return "";
      const bare = t.replace(/:$/, "");
      const isHeading = /^market conditions$/i.test(bare)
        || (bare.length < 100 && !/^[-•*]/.test(bare) && symbols.some(s => bare.toUpperCase().includes(s)) && !LABELS.some(l => bare.startsWith(l)));
      if (isHeading) return `<h4 class="ai-h">${esc(bare)}</h4>`;
      const m = t.replace(/^[-•*]\s*/, "").match(/^([^:]{2,24}):\s*(.*)$/);
      if (m && LABELS.some(l => m[1].trim().startsWith(l))) return `<p><strong>${esc(m[1])}:</strong> ${esc(m[2])}</p>`;
      return `<p>${esc(t)}</p>`;
    }).join("");
  }

  async function runOutlook() {
    const id = wlSelect.value;
    if (!id || aiBtn.disabled) return;
    const seq = ++aiSeq;
    aiBtn.disabled = true;
    aiOut.innerHTML = loading("Claude is reading the headlines and ranges… this can take up to a minute");
    try {
      const d = await getJSON(`/api/news/watchlist/${encodeURIComponent(id)}/outlook`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: "{}"
      });
      if (seq !== aiSeq) return;
      if (d.symbols) lastSymbols = d.symbols;
      aiOut.innerHTML = `<div class="ai-text">${renderOutlook(d.text)}</div>
        <div class="ai-foot">
          ${d.disclaimer ? `<div>${esc(d.disclaimer)}</div>` : ""}
          <div>${d.generatedAt ? `Generated ${esc(Fmt.relTime(d.generatedAt))}` : ""}${d.model ? ` · ${esc(d.model)}` : ""}</div>
        </div>`;
    } catch (e) {
      if (seq !== aiSeq) return;
      aiOut.innerHTML = e.code === "not_configured"
        ? `<div class="ai-msg">${esc(AI_NOT_CONFIGURED)}</div>`
        : errorBox(`Couldn't get the AI outlook: ${e.message}`);
    } finally {
      if (seq === aiSeq) aiBtn.disabled = false;
    }
  }

  // ---------------------------------------------------------------- open / close
  async function open() {
    lastFocus = document.activeElement;
    view.hidden = false;
    document.body.classList.add("news-open");
    view.scrollTop = 0;
    backBtn.focus();
    wlSelect.innerHTML = "";          // default to the sidebar's active watchlist each time the view opens
    await loadWatchlists();
    loadMarket();
    loadShares();
  }
  function close() {
    view.hidden = true;
    document.body.classList.remove("news-open");
    marketSeq++; sharesSeq++; aiSeq++;
    aiBtn.disabled = false;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  openBtn.addEventListener("click", open);
  backBtn.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !view.hidden && !document.querySelector(".modal-overlay.active")) close();
  });
  wlSelect.addEventListener("change", loadShares);
  refreshBtn.addEventListener("click", async () => { await loadWatchlists(); loadMarket(); loadShares(); });
  aiBtn.addEventListener("click", runOutlook);
  regionTabs.querySelectorAll("[data-region]").forEach(b => b.addEventListener("click", () => {
    region = b.dataset.region;
    regionTabs.querySelectorAll("[data-region]").forEach(x => {
      x.classList.toggle("active", x === b);
      x.setAttribute("aria-selected", x === b ? "true" : "false");
    });
    loadMarket();
  }));
  // Logging out hides the app; make sure the panel does not linger for the next user.
  const logoutBtn = $("logoutBtn");
  if (logoutBtn) logoutBtn.addEventListener("click", () => { if (!view.hidden) close(); });
})();
