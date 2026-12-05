/**
 * SharePulse - "User Guide" button: quick tips pop-up in English or Malayalam,
 * with a link to the full guide (/guide). The chosen language is shared with the guide page.
 */
(function () {
  const LANG_KEY = "sharepulse_guide_lang";
  const TEXT = {
    en: {
      title: "Quick tips",
      link: "Open the full user guide ↗",
      tips: [
        "<strong>Find a share:</strong> type its name or symbol in the search box, or click a share in your watchlist on the left.",
        "<strong>Performance &amp; Outlook</strong> shows how the share has done compared with NIFTY 50 (or the S&amp;P 500), including a “Growth of ₹100” graph.",
        "The <strong>score (0–100)</strong> is calculated from price trends. It is not a buy or sell recommendation.",
        "The <strong>30-day likely range</strong> is based on how much the price moved in the past. It is not a forecast.",
        "In <strong>My Trade Plan</strong>, enter the price you bought at, your target sell price, your next buy price and a stop-loss, then click <strong>Save Plan</strong>. Badges in your watchlist show when a target is reached.",
        "<strong>Trader tools</strong> help you decide how many shares to buy, plan buying more at a lower price, and estimate charges and tax.",
        "<strong>📰 Market News</strong> (top bar) shows market headlines and news for every share in any of your watchlists, with Bear / Base / Bull ranges for 2 weeks to 1 year. These ranges come from past price swings — they are not predictions.",
        "Prices may be delayed and refresh every minute. Always check the price with your broker before you trade.",
        "This app explains past data. It is <strong>not investment advice</strong>."
      ]
    },
    ml: {
      title: "പെട്ടെന്നുള്ള നിർദ്ദേശങ്ങൾ",
      link: "പൂർണ്ണ ഉപയോക്തൃ ഗൈഡ് തുറക്കുക ↗",
      tips: [
        "<strong>ഒരു ഷെയർ കണ്ടെത്താൻ:</strong> സെർച്ച് ബോക്സിൽ അതിന്റെ പേര് അല്ലെങ്കിൽ സിംബൽ ടൈപ്പ് ചെയ്യുക, അല്ലെങ്കിൽ ഇടതുവശത്തുള്ള വാച്ച്‌ലിസ്റ്റിലെ ഷെയറിൽ ക്ലിക്ക് ചെയ്യുക.",
        "<strong>Performance &amp; Outlook</strong> വിഭാഗത്തിൽ, NIFTY 50 (അല്ലെങ്കിൽ S&amp;P 500) സൂചികയുമായി താരതമ്യം ചെയ്ത് ഷെയറിന്റെ പ്രകടനം കാണാം. “Growth of ₹100” ഗ്രാഫും ഇതിലുണ്ട്.",
        "<strong>സ്കോർ (0–100)</strong> വിലയുടെ ട്രെൻഡുകളിൽ നിന്ന് കണക്കാക്കുന്നതാണ്. ഇത് വാങ്ങാനോ വിൽക്കാനോ ഉള്ള ശുപാർശയല്ല.",
        "<strong>30 ദിവസത്തെ സാധ്യതയുള്ള വില പരിധി</strong>, മുൻപ് വില എത്രത്തോളം മാറി എന്നതിനെ അടിസ്ഥാനമാക്കിയുള്ളതാണ്. ഇതൊരു പ്രവചനമല്ല.",
        "<strong>My Trade Plan</strong>-ൽ നിങ്ങൾ വാങ്ങിയ വില, വിൽക്കാനുള്ള ലക്ഷ്യവില, അടുത്തതായി വാങ്ങാനുള്ള വില, സ്റ്റോപ്പ്-ലോസ് എന്നിവ നൽകി <strong>Save Plan</strong> ക്ലിക്ക് ചെയ്യുക. ലക്ഷ്യവിലയിൽ എത്തുമ്പോൾ വാച്ച്‌ലിസ്റ്റിലെ ബാഡ്ജുകൾ അത് കാണിക്കും.",
        "എത്ര ഷെയറുകൾ വാങ്ങണം എന്ന് തീരുമാനിക്കാനും, കുറഞ്ഞ വിലയ്ക്ക് കൂടുതൽ വാങ്ങുന്നത് പ്ലാൻ ചെയ്യാനും, ചാർജുകളും നികുതിയും കണക്കാക്കാനും <strong>Trader tools</strong> സഹായിക്കും.",
        "<strong>📰 Market News</strong> (മുകളിലെ ബാർ) വിപണി വാർത്തകളും, നിങ്ങളുടെ ഏത് വാച്ച്‌ലിസ്റ്റിലെയും ഓരോ ഷെയറിന്റെ വാർത്തകളും, 2 ആഴ്ച മുതൽ 1 വർഷം വരെയുള്ള Bear / Base / Bull വില പരിധികളും കാണിക്കും. ഈ പരിധികൾ മുൻകാല വിലമാറ്റങ്ങളിൽ നിന്നുള്ളതാണ് — പ്രവചനങ്ങളല്ല.",
        "വിലകൾ അൽപ്പം വൈകിയേക്കാം; ഓരോ മിനിറ്റിലും പുതുക്കും. ട്രേഡ് ചെയ്യുന്നതിന് മുമ്പ് എപ്പോഴും നിങ്ങളുടെ ബ്രോക്കറിൽ വില പരിശോധിക്കുക.",
        "ഈ ആപ്പ് മുൻകാല ഡാറ്റ വിശദീകരിക്കുന്നു. ഇത് <strong>നിക്ഷേപ ഉപദേശമല്ല</strong>."
      ]
    }
  };

  const overlay = document.getElementById("helpModalOverlay");
  const openBtn = document.getElementById("helpBtn");
  if (!overlay || !openBtn) return;
  const tipsEl = document.getElementById("helpTips");
  const titleEl = document.getElementById("helpTitle");
  const linkEl = document.getElementById("helpFullGuideLink");

  function getLang() {
    try { return localStorage.getItem(LANG_KEY) === "ml" ? "ml" : "en"; } catch (e) { return "en"; }
  }
  function render(lang) {
    const t = TEXT[lang];
    titleEl.textContent = t.title;
    linkEl.textContent = t.link;
    linkEl.href = `/guide#lang=${lang}`;
    tipsEl.setAttribute("lang", lang);
    tipsEl.innerHTML = t.tips.map(x => `<li>${x}</li>`).join("");
    overlay.querySelectorAll(".help-lang-btn").forEach(b => b.classList.toggle("active", b.dataset.lang === lang));
  }

  overlay.querySelectorAll(".help-lang-btn").forEach(b => b.addEventListener("click", () => {
    try { localStorage.setItem(LANG_KEY, b.dataset.lang); } catch (e) { /* storage unavailable */ }
    render(b.dataset.lang);
  }));
  const close = () => overlay.classList.remove("active");
  openBtn.addEventListener("click", () => { render(getLang()); overlay.classList.add("active"); });
  document.getElementById("closeHelpModalBtn").addEventListener("click", close);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && overlay.classList.contains("active")) close(); });
})();
