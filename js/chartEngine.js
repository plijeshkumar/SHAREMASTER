/**
 * SharePulse - Price chart (Chart.js) rendered from real history data:
 * close prices plus 50/200-day simple moving averages when the backend provides them.
 */

const ChartEngine = {
  chartInstance: null,

  destroy() {
    if (this.chartInstance) {
      this.chartInstance.destroy();
      this.chartInstance = null;
    }
  },

  formatLabel(iso, range, tz) {
    const d = new Date(iso);
    if (isNaN(d)) return String(iso);
    // Date-only labels (daily/weekly bars) are calendar dates: format in UTC so they never shift a day.
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(String(iso));
    const opt = dateOnly ? { timeZone: "UTC" } : (tz ? { timeZone: tz } : {});
    if (range === "1D") return d.toLocaleTimeString("en-GB", { ...opt, hour: "2-digit", minute: "2-digit" });
    if (range === "1W") return d.toLocaleString("en-GB", { ...opt, weekday: "short", hour: "2-digit", minute: "2-digit" });
    if (range === "5Y" || range === "1Y" || range === "6M") return d.toLocaleDateString("en-GB", { ...opt, day: "numeric", month: "short", year: "2-digit" });
    return d.toLocaleDateString("en-GB", { ...opt, day: "numeric", month: "short" });
  },

  /**
   * hist: {range, labels:[iso], close:[], sma50:[], sma200:[]}
   * opts: {currency, tz}
   * Returns {hasSma50, hasSma200} so the caller can toggle legend items.
   */
  renderChart(canvasId, hist, stock, opts = {}) {
    const ctx = document.getElementById(canvasId);
    if (!ctx || typeof Chart === "undefined") return null;
    this.destroy();

    const close = hist.close || [];
    const sma50 = hist.sma50 || [];
    const sma200 = hist.sma200 || [];
    const hasSma50 = sma50.some(v => v != null);
    const hasSma200 = sma200.some(v => v != null);

    const valid = close.filter(v => v != null);
    const isPositive = valid.length < 2 || valid[valid.length - 1] >= valid[0];
    const mainColor = isPositive ? "#10b981" : "#ef4444";
    const gradientBg = ctx.getContext("2d").createLinearGradient(0, 0, 0, 260);
    gradientBg.addColorStop(0, isPositive ? "rgba(16, 185, 129, 0.35)" : "rgba(239, 68, 68, 0.35)");
    gradientBg.addColorStop(1, "rgba(11, 15, 25, 0.0)");

    const fmtMoney = (v) => Fmt.money(v, opts.currency);
    const labels = (hist.labels || []).map(l => this.formatLabel(l, hist.range, opts.tz));

    const datasets = [{
      label: `${stock.symbol} Close`,
      data: close,
      borderColor: mainColor,
      borderWidth: 2.2,
      backgroundColor: gradientBg,
      fill: true,
      tension: 0.15,
      pointRadius: 0,
      pointHoverRadius: 5,
      pointHoverBackgroundColor: mainColor,
      pointHoverBorderColor: "#fff",
      pointHoverBorderWidth: 2,
      spanGaps: true
    }];
    if (hasSma50) {
      datasets.push({ label: "50-day SMA", data: sma50, borderColor: "#f59e0b", borderWidth: 1.5, borderDash: [4, 4], fill: false, tension: 0.15, pointRadius: 0 });
    }
    if (hasSma200) {
      datasets.push({ label: "200-day SMA", data: sma200, borderColor: "#ec4899", borderWidth: 1.5, borderDash: [2, 2], fill: false, tension: 0.15, pointRadius: 0 });
    }

    this.chartInstance = new Chart(ctx, {
      type: "line",
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 300 },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "rgba(15, 22, 36, 0.95)",
            titleColor: "#f3f4f6",
            bodyColor: "#9ca3af",
            borderColor: "rgba(99, 102, 241, 0.4)",
            borderWidth: 1,
            padding: 10,
            filter: (item) => item.parsed && item.parsed.y != null,
            callbacks: {
              label: (c) => `${c.dataset.label}: ${fmtMoney(c.parsed.y)}`
            }
          }
        },
        scales: {
          x: {
            grid: { color: "rgba(255, 255, 255, 0.04)" },
            ticks: { color: "#6b7280", font: { size: 11 }, maxTicksLimit: 8, maxRotation: 0, autoSkip: true }
          },
          y: {
            position: "right",
            grid: { color: "rgba(255, 255, 255, 0.04)" },
            ticks: { color: "#6b7280", font: { size: 11 }, callback: (v) => fmtMoney(v) }
          }
        }
      }
    });
    return { hasSma50, hasSma200 };
  }
};

/**
 * "Growth of 100" chart: the share vs its benchmark index, both rebased to 100 at the start.
 * cmp: {range, labels, stock:[], benchmark:{name, values:[]}}; opts: {symbol, log}
 */
const CompareChart = {
  chartInstance: null,

  destroy() {
    if (this.chartInstance) { this.chartInstance.destroy(); this.chartInstance = null; }
  },

  render(canvas, cmp, opts = {}) {
    if (!canvas || typeof Chart === "undefined") return;
    this.destroy();
    const fmtGrowth = (v) => {
      const pct = v - 100;
      return `${v.toLocaleString("en-IN", { maximumFractionDigits: v >= 1000 ? 0 : 1 })} (${pct >= 0 ? "+" : ""}${pct.toLocaleString("en-IN", { maximumFractionDigits: 1 })}%)`;
    };
    const labels = (cmp.labels || []).map(l => ChartEngine.formatLabel(l, cmp.range === "1M" ? "1M" : "1Y"));
    const datasets = [{
      label: opts.symbol || "Share",
      data: cmp.stock || [],
      borderColor: "#6366f1",
      backgroundColor: "rgba(99, 102, 241, 0.12)",
      borderWidth: 2.2, fill: false, tension: 0.15, pointRadius: 0, pointHoverRadius: 4, spanGaps: true
    }];
    const bench = cmp.benchmark || {};
    if (Array.isArray(bench.values) && bench.values.some(v => v != null)) {
      datasets.push({
        label: bench.name || "Index",
        data: bench.values,
        borderColor: "#9ca3af",
        borderWidth: 1.8, borderDash: [5, 4], fill: false, tension: 0.15, pointRadius: 0, pointHoverRadius: 4, spanGaps: true
      });
    }
    this.chartInstance = new Chart(canvas, {
      type: "line",
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 250 },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: true, position: "top", align: "start", labels: { color: "#9ca3af", boxWidth: 18, boxHeight: 2, font: { size: 11 } } },
          tooltip: {
            backgroundColor: "rgba(15, 22, 36, 0.95)", titleColor: "#f3f4f6", bodyColor: "#d1d5db",
            borderColor: "rgba(99, 102, 241, 0.4)", borderWidth: 1, padding: 10,
            filter: (item) => item.parsed && item.parsed.y != null,
            callbacks: { label: (c) => `${c.dataset.label}: ${fmtGrowth(c.parsed.y)}` }
          }
        },
        scales: {
          x: { grid: { color: "rgba(255, 255, 255, 0.04)" }, ticks: { color: "#6b7280", font: { size: 11 }, maxTicksLimit: 7, maxRotation: 0, autoSkip: true } },
          y: {
            type: opts.log ? "logarithmic" : "linear",
            position: "right",
            grid: { color: "rgba(255, 255, 255, 0.04)" },
            ticks: {
              color: "#6b7280", font: { size: 11 }, maxTicksLimit: 7,
              callback: (v) => Number(v).toLocaleString("en-IN", { maximumFractionDigits: 0 })
            }
          }
        }
      }
    });
  }
};
