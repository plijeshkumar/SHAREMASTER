/**
 * SharePulse AI - Interactive Charting Engine
 * Uses Chart.js with dynamic gradients, SMA overlays, and responsive tooltips.
 */

const ChartEngine = {
  chartInstance: null,

  /**
   * Renders or updates the main stock price performance chart
   */
  renderChart(canvasId, chartData, stock) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    // Destroy existing instance to prevent canvas reuse errors
    if (this.chartInstance) {
      this.chartInstance.destroy();
    }

    const isPositive = stock.changePercent >= 0;
    const isIndia = stock.region.includes("India");
    const currency = isIndia ? "₹" : "$";

    const mainColor = isPositive ? "#10b981" : "#ef4444";
    const gradientBg = ctx.getContext("2d").createLinearGradient(0, 0, 0, 260);
    gradientBg.addColorStop(0, isPositive ? "rgba(16, 185, 129, 0.35)" : "rgba(239, 68, 68, 0.35)");
    gradientBg.addColorStop(1, "rgba(11, 15, 25, 0.0)");

    this.chartInstance = new Chart(ctx, {
      type: "line",
      data: {
        labels: chartData.labels,
        datasets: [
          {
            label: `${stock.symbol} Price (${currency})`,
            data: chartData.prices,
            borderColor: mainColor,
            borderWidth: 2.5,
            backgroundColor: gradientBg,
            fill: true,
            tension: 0.25,
            pointRadius: 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: mainColor,
            pointHoverBorderColor: "#fff",
            pointHoverBorderWidth: 2
          },
          {
            label: "50-SMA",
            data: chartData.sma50List,
            borderColor: "#f59e0b",
            borderWidth: 1.5,
            borderDash: [4, 4],
            fill: false,
            tension: 0.2,
            pointRadius: 0
          },
          {
            label: "200-SMA",
            data: chartData.sma200List,
            borderColor: "#ec4899",
            borderWidth: 1.5,
            borderDash: [2, 2],
            fill: false,
            tension: 0.2,
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "rgba(15, 22, 36, 0.95)",
            titleColor: "#f3f4f6",
            bodyColor: "#9ca3af",
            borderColor: "rgba(99, 102, 241, 0.4)",
            borderWidth: 1,
            padding: 10,
            displayColors: true,
            callbacks: {
              label: function (context) {
                return `${context.dataset.label}: ${currency}${context.parsed.y.toLocaleString()}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: "rgba(255, 255, 255, 0.04)" },
            ticks: { color: "#6b7280", font: { size: 11 } }
          },
          y: {
            position: "right",
            grid: { color: "rgba(255, 255, 255, 0.04)" },
            ticks: {
              color: "#6b7280",
              font: { size: 11 },
              callback: function (value) {
                return `${currency}${value.toLocaleString()}`;
              }
            }
          }
        }
      }
    });
  }
};
