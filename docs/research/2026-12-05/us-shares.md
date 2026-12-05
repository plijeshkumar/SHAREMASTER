# US shares: company news check (as of 2026-12-05)

Scope: NVDA, AAPL, TSLA, MSFT, AMZN. Window: early Nov to 5 Dec 2026, with the last two weeks weighted most. App data comes from `a_<SYM>.json`, `s_<SYM>.json` and `n_<SYM>.json`, all as of the 2026-12-04 close.

Conventions:
- **[unconfirmed]** means only one secondary or AI-generated source gave the figure, or sources disagreed.
- Analyst targets are dated by the article that reported them, not necessarily by the broker's note.
- Nothing here is investment advice.

---

## Market backdrop on Fri 4 Dec 2026

Three things hit AI stocks on the same day:
- **OpenAI miss.** A WSJ report said OpenAI's annualised revenue was about $50bn at the end of November, flat since September and about 20% below its internal Q4 target.
- **Weak jobs data.** November nonfarm payrolls were -6K against +90K expected.
- **Nvidia's 10-Q delay.**

Index moves that day: Nasdaq -2.4%, S&P 500 -1.5%. Chip names also fell: Broadcom -7.8%, AMD -8.0%, Oracle -9.4%, CoreWeave -12.2%. Anthropic, now listed, rose 4.1% and joins the Nasdaq-100 on 21 Dec. [cnttrading daily recap, 2026-12-04](https://cnttrading.substack.com/p/daily-market-2026-12-04); [Motley Fool, 2026-12-04](https://www.fool.com/investing/2026/12/04/nvidia-just-admitted-its-financial-controls-failed-and-delayed-its-10-q-here-s-what-investors-should-do/).

This explains part of why the app shows the S&P 500 at -5.1% over 1M.

---

## NVDA (Nvidia): app price $138.81, score 14/100 (Bearish)

### Is $138.81 real? Was there a split or a data error?

The price is real. There was no split and no data error.
- **Price confirmed.** Motley Fool (4 Dec, 5:04pm ET) reports NVDA "fell nearly 8% (7.81%) to $138.81". cnttrading gives the same: 7.8% to $138.81 on 335M shares. Both match the app's `change -11.76 / -7.81%`. [Fool](https://www.fool.com/investing/2026/12/04/nvidia-just-admitted-its-financial-controls-failed-and-delayed-its-10-q-here-s-what-investors-should-do/), [cnttrading](https://cnttrading.substack.com/p/daily-market-2026-12-04)
- **Record high.** The record close was **$239.24 on 6 Oct 2026**, so the stock is about 42% below its peak. Year to date it is about -26%. [Stocktwits/Yahoo, 2026-12-04](https://finance.yahoo.com/markets/stocks/articles/nvda-stock-drops-another-10-171158053.html); the record close figure comes via a search summary of Benzinga, whose page returned 403.
- **No split.** The last split was 10-for-1 in June 2024. No 2026 split was found, and the Q3 FY27 press release (17 Nov) mentions none. [Fool/Nasdaq split history](https://www.fool.com/investing/2026/05/03/nvidia-has-split-its-stock-480-for-1-since-2000-he/), [NVIDIA Q3 FY27 release](https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027)
- **Internal check.** App market cap $3.352T ÷ $138.81 ≈ 24.1bn shares. That matches Nvidia's post-2024-split share count.
- **Earlier price point.** HSBC's article (14 Nov) cites a close of $162.85 on 13 Nov, the sixth straight weekly loss. [Yahoo/24-7 Wall St, 2026-11-14](https://finance.yahoo.com/markets/stocks/articles/hsbc-just-downgraded-nvidia-cut-170353729.html)
- **Caveat on 1W return.** The Stocktwits page's sidebar showed "$138.81, -11.25%". That is a different reference price. The app's -7.81% daily change is the one that matches primary reporting.

### Why NVDA is weak: governance and regulatory crisis, not demand

**Timeline**

| Date | Event | Source |
|---|---|---|
| 8 Nov | Board commissions an outside investigation into CEO Jensen Huang's relationship with Alice Huang, a former executive of Megaspeed, the Singapore customer at the centre of China chip-diversion questions. The probe also covers his relationships with employees, ex-EVP Ajay Puri's ties to a former Super Micro sales leader, and possible export-control violations. | [CNBC, 2026-12-04](https://www.cnbc.com/2026/12/04/jensen-huang-testimony-transcript-live-updates.html) |
| 11 Nov | Huang steps down. CFO Colette Kress becomes interim CEO. | [Fool](https://www.fool.com/investing/2026/12/04/nvidia-just-admitted-its-financial-controls-failed-and-delayed-its-10-q-here-s-what-investors-should-do/), [HSBC article](https://finance.yahoo.com/markets/stocks/articles/hsbc-just-downgraded-nvidia-cut-170353729.html) |
| 11–14 Nov | Wave of downgrades: Baird, HSBC, Melius, Truist, Bernstein, KeyBanc, Evercore, Oppenheimer. Details below. | see analyst table |
| 17 Nov | Q3 FY27 results beat. Nvidia breaks with its usual practice and does not file the 10-Q alongside them. | [NVIDIA release](https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027) |
| 23 Nov | Huang reinstated after 11 days. CNBC says VP JD Vance called the board to back his return, and reports the stock "jumped 31%" that day. **[unconfirmed]**: single source, read through a summariser. | [CNBC](https://www.cnbc.com/2026/12/04/jensen-huang-testimony-transcript-live-updates.html) |
| November overall | NVDA fell about 25%, its worst month since 2022. | [CNBC](https://www.cnbc.com/2026/12/04/jensen-huang-testimony-transcript-live-updates.html) |
| 1 Dec | Closed-door House testimony. The transcript, released 4 Dec, shows about 138 "I do not recall" answers. | [CNBC](https://www.cnbc.com/2026/12/04/jensen-huang-testimony-transcript-live-updates.html) |
| 3 Dec | Public Senate Banking testimony, widely described as damaging. Huang acknowledged he knew of evidence of chip diversion in early 2026 after previously calling such claims unsupported. Senate Banking Chair Tim Scott requested Megaspeed records and said the committee is preparing board subpoenas. | [CNBC](https://www.cnbc.com/2026/12/04/jensen-huang-testimony-transcript-live-updates.html), [TechCrunch, 2026-12-03](https://techcrunch.com/2026/12/03/nvidia-ceo-jensen-huangs-credibility-takes-a-beating-in-the-senate/); the Forbes page returned 403 |
| 4 Dec | Reports (Semafor via Barron's) that Nvidia would miss its 10-Q deadline; the stock fell 7.8%. After the close Nvidia filed an NT 10-Q disclosing **material weaknesses in internal control over financial reporting**: "tone at the top", undisclosed relationships under the conflict-of-interest policy, and hotline reports not escalated. Prior management and PwC conclusions on controls "should no longer be relied upon". Nvidia says prior financials were **not misstated** and expects to file within the 5-day extension, about 9 Dec. It is also reviewing "certain shipments of controlled products in Taiwan". Shares fell another 1–3.7% after hours (sources differ). | [Fool](https://www.fool.com/investing/2026/12/04/nvidia-just-admitted-its-financial-controls-failed-and-delayed-its-10-q-here-s-what-investors-should-do/), [Stocktwits/Yahoo](https://finance.yahoo.com/markets/stocks/articles/nvda-stock-drops-another-10-171158053.html), [cnttrading](https://cnttrading.substack.com/p/daily-market-2026-12-04) |

Other overhangs:
- Stocktwits reports an SEC probe of the accounting and a DOJ probe of possible chip smuggling. **[unconfirmed]**: secondary source only.
- Kalshi gave about a 1-in-3 chance that Huang leaves as CEO by March, per CNBC. cnttrading put the odds of an exit next year at 47%.
- Huang's security clearance was revoked, per Energy Secretary Chris Wright as reported by CNBC.
- Huang has a classified House Intelligence briefing on **10 Dec**.
- Demand and pricing worries add to this. The app headlines cite SemiAnalysis saying GPU rents eased about 10% and Amazon launching models on its own chips. The OpenAI revenue stall hurts the whole AI-capex chain.

### Latest results (Q3 FY27, reported 17 Nov 2026)

Source: [NVIDIA release](https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027), [SEC 8-K](https://www.sec.gov/Archives/edgar/data/0001045810/000104581026000088/q3fy27pr.htm).

- **Revenue:** $115.8bn, +103% y/y and +20% q/q, above the $108bn ±2% guide.
- **Data Center:** $107.6bn, +110% y/y.
- **Gross margin:** 74.8% GAAP. **EPS:** $2.70 GAAP, $2.68 non-GAAP.
- **Q4 FY27 guide:** revenue **$130bn ±3%** (includes an extra week), gross margin 71–72%. It assumes **no China data-centre compute revenue**.
- **Capital return:** $28.1bn returned in Q3. Buyback authorisation was raised by $150bn, leaving $227.3bn. Dividend of $0.25 payable 23 Dec.

The app's fundamentals (forward P/E 8.4, revenue growth 103%) are consistent with this. The stock trades at a crisis multiple while fundamentals remain strong. HSBC noted a forward P/E of about 11x on 13 Nov, the lowest in 15 years.

### Analysts

| Firm / analyst | Action | Target | Date (article) | Source |
|---|---|---|---|---|
| Baird (Tristan Gerra) | Buy → Hold | $500 → $200 | 11 Nov | [TipRanks](https://www.tipranks.com/news/why-nvidia-stock-was-downgraded-to-hold-by-a-top-analyst-and-price-target-halved-to-200) |
| HSBC (Frank Lee) | Buy → Hold | ~$370 → $170 (prior also reported as $365/$375) | 14 Nov | [Yahoo/24-7](https://finance.yahoo.com/markets/stocks/articles/hsbc-just-downgraded-nvidia-cut-170353729.html) |
| Truist, Bernstein, KeyBanc, Evercore ISI, Oppenheimer | Hold-type downgrades after Huang's exit | not given | by 14 Nov | same |
| Barclays | cut, still positive | $275 → $210 | by 14 Nov | same |
| DA Davidson | cut, still positive | $300 → $200 | by 14 Nov | same |
| Wells Fargo | Overweight | $300 (later reportedly cut) | by 14 Nov | same |
| Melius | → Hold | $315 → $185 | 12 Nov **[unconfirmed]** | search summary of Yahoo quote page |

Notes on the table:
- Baird's $500 prior target looks high against a $239 record close. It is reported that way, but treat it as **[unconfirmed]**.
- Gerra's reasons were: lower visibility into 2027 data-centre demand, hyperscaler capex growth of 40% or less in 2027, a possible $5bn write-down from an H200 China ban, Southeast Asia channel risk, and CEO uncertainty.

Consensus:
- On 14 Nov: Buy across 61 analysts, average target **$279.63** ([Yahoo/24-7](https://finance.yahoo.com/markets/stocks/articles/hsbc-just-downgraded-nvidia-cut-170353729.html)).
- A later TradingView figure gives **$238.32**, range **$130–$369**, from 60 analysts. **[unconfirmed]**: search snippet only.
- A 4 Dec recap citing "Rothschild Redburn → Neutral, shares $785" is inconsistent with real prices and is **discarded as unreliable**.

### Catalysts and risks

Catalysts:
- 10-Q filing, expected by about **9 Dec**. Its risk-factor and controls sections are the key read.
- Huang's House Intelligence briefing on **10 Dec**.
- Possible Senate subpoenas of board members.
- Outcome of the board investigation.
- The Taiwan shipments review and any export-control findings.
- Ex-dividend done (record date 2 Dec); dividend paid 23 Dec.
- **Next earnings: Q4 FY27, likely late Feb 2027 [date unconfirmed]**.

Risks:
- Management instability or a CEO exit.
- Restatement or enforcement, although Nvidia says there was no misstatement.
- Tighter export rules for China and Southeast Asia.
- Slower hyperscaler capex, including fallout from the OpenAI stall.
- Custom silicon (Trainium3 claims more than 2x tokens per dollar versus GB300).

**Tone: strongly negative (governance and legal), while operations remain very strong.**

---

## AAPL (Apple): app price $345.87, score 77 (Bullish)

### Latest results (FQ4 2026, quarter to 26 Sep, reported 2 Nov 2026)

Source: [Apple Newsroom](https://www.apple.com/newsroom/2026/11/apple-reports-fourth-quarter-results/).

- **Revenue:** $114.5bn, +12%. **EPS:** $2.10, +14% (includes $0.05 from tariff refunds).
- **Gross margin:** 47.9%.
- **Records:** September-quarter records for revenue, iPhone, net income and EPS. Services hit an all-time high.
- **FY26 revenue:** a record $479bn.
- **Dividend:** $0.27.
- **Leadership:** the CEO is now **John Ternus** and the CFO is Kevan Parekh.
- Search summaries put iPhone revenue at $57.6bn (+17%) [unconfirmed: search summary]. A TradingView AI summary puts Services at $31.6bn (+10%) and Mac at $10.8bn (+24%) **[unconfirmed]**.

### Guidance for the December quarter

- **Revenue:** +7% to 10%.
- **Gross margin:** 45–46%, down from 47.9%. Apple blames mostly memory costs, plus Siri AI costs.
- Ternus called memory pricing "unprecedented" and expects memory prices to keep rising beyond December.
- Mac and iPad supply will be constrained.
- There is no outlook beyond the December quarter.

Sources: [MacRumors, 2026-11-02](https://www.macrumors.com/2026/11/02/apple-memory-costs-increase-december/), [TradingView key facts](https://tradingview.com/news/tradingview:a60efb5a55fc3:0-key-facts-apple-revenue-12-7-10-outlook-app-store-growth-slows). One outlier source claimed +10–12% and 47–48%, which conflicts with the rest, so it is not used.

### Major news

- **iPhone cycle.** The iPhone 18 Pro and Pro Max shipped, along with the foldable **iPhone Duo** (about $2,000), which launched in October and sold out online within hours. There are reports of repair-parts shortages (Bloomberg, via Longbridge). There are also reports that Apple raised its Duo build target by about 44%; Apple has not confirmed this **[unconfirmed]**. A new Siri AI is positioned as the holiday driver. [Longbridge recap, 2026-12-05](https://longbridge.com/en/news/307819617), [TradingView](https://tradingview.com/news/tradingview:a60efb5a55fc3:0-key-facts-apple-revenue-12-7-10-outlook-app-store-growth-slows)
- **App Store.** Growth slowed to 6% in November from 7% in October.
- **Optis case.** Apple won its UK Supreme Court appeal in the Optis 4G patent case (4 Dec), overturning a $502m award.
- **China.** CAICT data showed foreign-brand phone shipments up 25% y/y in October.
- **Bearish views.** Michael Burry disclosed a short position, citing valuation (about 38x P/E).
- **Insider sales.** The general counsel sold about $0.84m under a 10b5-1 plan on 1 Dec at $350.93. A report that the COO sold about $38.8m is **[unconfirmed]**.
- **Week of 4 Dec.** AAPL fell 3.53% to $345.87, against a record high of about $360. This matches the app. [Longbridge](https://longbridge.com/en/news/307819617)

### Analysts

| Firm | Rating | Target | Date (article) | Source |
|---|---|---|---|---|
| China Renaissance | Hold → Buy | $280 → $425 (Street high) | ~11 Nov | [Invezz, 2026-11-11](https://invezz.com/news/2026/11/11/apple-stock-gains-1-6-as-this-analyst-sets-a-425-target/) (search summary) |
| Evercore ISI | Outperform | $380 | Nov | [TradingView](https://tradingview.com/news/tradingview:a60efb5a55fc3:0-key-facts-apple-revenue-12-7-10-outlook-app-store-growth-slows) |
| Morgan Stanley | n/a | $350 | Nov **[unconfirmed]** | search summary |
| Wedbush | Outperform | $400 | **[unconfirmed]** | search summary |
| Bank of America | Buy | $380 → $370 | **[unconfirmed]** | search summary |

Consensus from Longbridge (45 firms): 20 Buy, 6 Outperform, 12 Hold, 3 Underperform, 3 Sell. Average target **$347.36**, only about 0.4% above the price. Range **$250–$425**. [Longbridge](https://longbridge.com/en/news/307819617)

### Catalysts and risks

Catalysts:
- **Next earnings: FQ1 2027 on Thu 28 Jan 2027**, after the close. Consensus is EPS about $2.91 on revenue about $156.4bn (Longbridge).
- Holiday iPhone Duo sell-through.
- Siri AI adoption.

Risks:
- Memory-cost squeeze on margins.
- Supply constraints.
- Rich valuation, with the stock at the consensus target.
- App Store slowdown.
- EU DMA rules.
- Tariffs.

**Tone: mildly positive to neutral. Fundamentals are solid, but the stock is priced near consensus targets and margins face memory-cost pressure.**

---

## TSLA (Tesla): app price $410.65, score 86 (Bullish)

### Latest results (Q3 2026, reported 21 Oct 2026)

Source: [Electrek, 2026-10-21](https://electrek.co/2026/10/21/tesla-tsla-q3-2026-financial-results/).

- **Revenue:** $28.05bn, flat y/y.
- **EPS:** non-GAAP $0.48 against a $0.45 consensus, down from $0.50. GAAP net income $787m, -43%.
- **Margins:** operating margin 2.6%. Gross margin 19.6%. Auto gross margin excluding credits 18.1%.
- **Spending:** R&D +69%. Capex $4.73bn. Free cash flow $1.53bn. Cash $45.4bn.
- **Deliveries:** 486,532, -2%.
- **FSD:** 1.74M active subscriptions, +67%.
- **Capex guide:** 2026 capex "more than $25bn" was not updated. One source claims a cut to $20bn **[unconfirmed]**.
- **Unsupervised FSD:** reportedly pushed to Q2 2027 and limited to Robotaxi zones **[unconfirmed: headline only]**.

### Recent news (last 2 weeks)

- **Annual meeting, 3 Dec (Austin).** Shareholders re-elected Musk, Denholm and Straubel. Musk's targets:
  - Optimus line at Fremont designed for about 1M units a year, with scale production around Q4 2027.
  - AI5 chip volume production in Q2 2027.
  - A few Cybercabs sold in December 2026, scaling in 2027.
  - Terafab: first test chip around June 2027, volume production in late 2028, and 1M wafers a month after 2032.

  These are Musk's projections, not firm plans. [TeslaNorth, 2026-12-03](https://teslanorth.com/2026/12/03/tesla-2026-shareholder-meeting-transcript-what-elon-musk-said/)
- **SpaceX merger talk.** Chair Denholm said both companies have special committees and no agreement yet. Bloomberg reportedly said a deal could come as early as December **[unconfirmed: search summary]**. [Admiral Markets](https://admiralmarkets.com/analytics/traders-blog/tesla-shareholder-meeting-december-3-2026-spacex-merger) (search summary)
- **FSD in China.** On 4 Dec Bloomberg reported a "partial approval" for more advanced features. FSD is sold in China as a one-time 64,000 yuan (about $9,600). Tesla says 1.7M customers pay for FSD. Jim Chanos notes FSD is under 2% of revenue; the article estimates about $1bn ARR. [Yahoo/TIKR, 2026-12-05](https://finance.yahoo.com/markets/stocks/articles/tesla-1-7-million-customers-131114654.html)
- **Robotaxi.** Next cities are Las Vegas, Jacksonville and Phoenix. The fleet has passed 10M autonomous miles. A Cybercab event in Miami is teased for **10 Dec** [TeslaNorth].
- **Energy.** Megafactory Texas is building about 200 Megapack 3s a week (app headline).
- **Week of 4 Dec.** TSLA rose 2.66% to $410.65 despite a 3.3% drop on Friday. The week's high was about $430.5 on Thursday. [Longbridge TSLQ recap, 2026-12-05](https://longbridge.com/en/news/307814975)

### Analysts

- **Morgan Stanley:** Equal Weight, target $410 → $440 **[date unconfirmed: search summary]**.
- **Consensus (Longbridge, 48 firms):** 16 Buy, 6 Overweight, 22 Hold, 1 Sell. Average target **$422.71**, range **$128–$600**. [Longbridge](https://longbridge.com/en/news/307814975)

### Catalysts and risks

Catalysts:
- Cybercab event on 10 Dec.
- SpaceX merger terms, including the swap ratio and Musk's control.
- Full China and EU FSD approvals.
- Q4 deliveries in early Jan 2027 [date unconfirmed].
- **Next earnings: FY2026 results on 27 Jan 2027**, after the close (Longbridge).

Risks:
- Earnings collapse: GAAP P/E about 450 and earnings growth -43.6% in the app.
- Heavy capex for Terafab.
- Repeatedly slipping autonomy timelines.
- Governance and merger dilution.
- High volatility.

**Tone: positive momentum and narrative (AI, robots, China FSD), but weak earnings. The stock's strength comes from the narrative, not from profits.**

---

## MSFT (Microsoft): app price $450.00, score 45 (Neutral)

### Latest results (FQ1 2027, quarter to 30 Sep, reported 28 Oct 2026)

Source: [DataStudios, 2026-10-31](https://www.datastudios.org/post/microsoft-q1-fy27-results-azure-48-percent-33-2-billion-capex-45-2-billion), a secondary source. The primary Microsoft IR page was not read.

- **Revenue:** $92.3bn, +19%.
- **EPS:** GAAP $4.92. Non-GAAP excluding OpenAI $4.89.
- **Azure:** **$33.2bn, +48%**, above the company's own 44–45% guide.
- **Microsoft Cloud:** $63.9bn, +30%.
- **Commercial RPO:** **$677bn, +73%**.
- **Capex:** $45.2bn including finance leases ($39.4bn cash).

FQ2 guidance:
- Revenue $96.0–97.1bn.
- **Azure +49–50%** in constant currency.
- Capex above $50bn.
- Microsoft Cloud gross margin about 65%.
- Calendar 2026 capex about $170bn.

### Why the stock fell about 19% in 1M (app)

- **OpenAI exposure.**
  - The WSJ report (4 Dec) said OpenAI's run rate stalled near $50bn, about 20% below its internal target.
  - Microsoft owns about 24–27% of OpenAI (sources differ).
  - Hunterbrook estimates about 30% of Microsoft's backlog is tied to OpenAI **[unconfirmed]**.
  - Other estimates put OpenAI at about 11% of Azure revenue **[unconfirmed]**.
  - MSFT fell about 3.7–3.8% on 4 Dec. [ad-hoc-news, 2026-12-05](https://www.ad-hoc-news.de/boerse/news/unternehmensnachrichten/microsoft-sinks-as-openai-misses-targets-and-an-outlook-outage-bites-into-cloud-growth/70648754), [cnttrading](https://cnttrading.substack.com/p/daily-market-2026-12-04)
- **Outlook outage.** A November outage of about a day will cut Microsoft 365 Commercial Cloud growth by 1–2 points this quarter, per Judson Althoff (1 Dec). CNBC estimated the cost at up to about $500m. [ad-hoc-news](https://www.ad-hoc-news.de/boerse/news/unternehmensnachrichten/microsoft-sinks-as-openai-misses-targets-and-an-outlook-outage-bites-into-cloud-growth/70648754)
- **Competition.** Anthropic, now public, threatens Office/Copilot and Azure, according to the app headlines (Barchart, Simply Wall St). Pressure in AI office software is also cited.
- **Regulation.** The EU is expected to designate Azure a DMA gatekeeper before the end of December **[unconfirmed: search summary]**.
- **Cost pressure.** Long-term data-centre lease liabilities exceed $364bn, and quarterly free cash flow is reportedly down 27% y/y. [TradingKey, 2026-12-04](https://www.tradingkey.com/news/market-movers/262335472-market-movers-msft-20261204) (AI-generated; **[unconfirmed]**)
- **Price check.** The 4 Dec close was about $449.5–$450 (sources differ slightly), matching the app's $450.00.

### Analysts

| Firm | Rating | Target | Date | Source |
|---|---|---|---|---|
| Jefferies | Buy | $575 → $650 | 14 Oct | MarketBeat via search **[unconfirmed]** |
| Stifel | n/a | → $650 | 29 Oct | MarketBeat via search **[unconfirmed]** |
| Mizuho | n/a | $625 | 18 Nov | MarketBeat via search **[unconfirmed]** |
| Guggenheim | n/a | $630 | 18 Nov | MarketBeat via search **[unconfirmed]** |

Consensus: average target about **$612–636**, range **$440–$870**, from 52–58 analysts (sources differ). [TradingKey](https://www.tradingkey.com/news/market-movers/262335472-market-movers-msft-20261204) gives $629.11 on average, a high of $870 and a low of $440. No fresh downgrade was found after the 4 Dec selloff.

### Catalysts and risks

Catalysts:
- Possible EU DMA gatekeeper decision (Azure).
- OpenAI fundraising or IPO news.
- **Next earnings: FQ2 2027, likely late Jan 2027 [date unconfirmed]**.
- Dividend: $0.98 per share, ex-date 18 Feb 2027, paid 11 Mar 2027.

Risks:
- Concentration on OpenAI.
- Returns on capex.
- Copilot monetisation and Anthropic competition.
- Outages.
- Regulation.

**Tone: mixed to negative near term. Azure is very strong, but sentiment is hit by OpenAI risk and the outage. The app's RSI of 27 is consistent with an oversold reading.**

---

## AMZN (Amazon): app price $254.52, score 59 (Neutral)

### Latest results (Q3 2026, reported 29 Oct 2026)

Source: [Amazon IR release](https://ir.aboutamazon.com/news-release/news-release-details/2026/Amazon-com-Announces-Third-Quarter-Results/default.aspx).

- **Net sales:** $201.9bn, +12%.
- **Operating income:** $28.1bn, a record 13.9% margin.
- **EPS:** $1.89, against $1.95 a year earlier, which included Anthropic gains.
- **AWS:** $46.0bn, **+39%**, the fastest growth in nearly 5 years. Operating income $17.8bn.
- **Advertising:** $19.6bn, +11%.
- **Cash:** trailing-twelve-month free cash flow **-$42.4bn**. 2026 cash capex about **$220bn**.
- **Q4 guide:** sales **$240–247bn** (+12–16%), operating income **$28.5–33.5bn**, advertising growth in the high teens.
- Jassy projected AWS growth above 40% in 2027–28 (search summary **[unconfirmed]**).

### Recent news

- **re:Invent (early Dec).**
  - Trainium3 is claimed to deliver more than 2x tokens per dollar versus Nvidia GB300.
  - Trainium4 is tracking about 10x the compute of Trainium3, with shipments ramping in H2 2027.
  - Ergo, Amazon's first in-house open-weight model, is priced at $1/$3 per million tokens.
  - Bedrock has more than 300k customers.
  - AWS CEO Garman: "We can't keep them on the shelf."

  [IBTimes AU, 2026-12-04](https://www.ibtimes.com.au/amazon-shares-fall-ai-chips-ergo-model-1879744), [Investing.com, 2026-12-02](https://www.investing.com/news/analyst-ratings/amazon-stock-price-target-reiterated-at-360-by-rosenblatt-on-aws-ai-progress-93CH-5061276)
- **Share price.** The stock fell anyway in the megacap selloff (about -2% on 3 Dec, -1.65% on 4 Dec to $254.52). The all-time closing high was $284.02 on 3 Aug 2026. Amazon's value from its Anthropic stake rose after Anthropic's IPO.
- **ARK.** Cathie Wood's ARK sold some AMZN (app headline, 5 Dec).

### Analysts

| Firm | Rating | Target | Date | Source |
|---|---|---|---|---|
| Rosenblatt (Scott Devitt) | Buy | $360 (some sources say raised from $310) | 2 Dec | [Investing.com](https://www.investing.com/news/analyst-ratings/amazon-stock-price-target-reiterated-at-360-by-rosenblatt-on-aws-ai-progress-93CH-5061276) |
| RBC (Brad Erickson) | Outperform | $330 | ~3 Dec | [IBTimes AU](https://www.ibtimes.com.au/amazon-shares-fall-ai-chips-ergo-model-1879744) |
| Citizens | Market Outperform | $275 | ~2 Dec | [Investing.com](https://www.investing.com/news/analyst-ratings/amazon-stock-price-target-reiterated-at-360-by-rosenblatt-on-aws-ai-progress-93CH-5061276) |
| Oppenheimer | n/a | $285 → $310 (Anthropic stake value) | ~2 Dec | same |
| KeyBanc | Overweight | $345 | early Dec **[unconfirmed]** | search summary |
| Evercore ISI / Wells Fargo | n/a | $355 / $326 | **[unconfirmed]** | search summary |

Consensus: about **$326–327** from 62 analysts (S&P Global via Stockanalysis), **[unconfirmed: search summary]**.

### Catalysts and risks

Catalysts:
- Holiday-quarter retail and advertising.
- Trainium adoption.
- Anthropic stake value.
- **Next earnings: Q4 2026, likely early Feb 2027 [date unconfirmed]**.

Risks:
- Negative free cash flow from very large capex, which rises further in 2027.
- AI-capex sentiment, including the OpenAI stall.
- Whether chips and models turn into AWS revenue.
- Consumer and jobs weakness (November payrolls -6K).

**Tone: positive on fundamentals (AWS acceleration, analyst support), but the stock is held back by the AI-capex and free-cash-flow debate and the sector selloff.**

---

## Sources actually read (WebFetch)

1. NVIDIA, "NVIDIA Announces Financial Results for Third Quarter Fiscal 2027" (2026-11-17): https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027
2. Motley Fool, "Nvidia Just Admitted Its Financial Controls Failed and Delayed Its 10-Q" (2026-12-04): https://www.fool.com/investing/2026/12/04/nvidia-just-admitted-its-financial-controls-failed-and-delayed-its-10-q-here-s-what-investors-should-do/
3. Yahoo/Stocktwits, "NVDA Stock Drops On Another 10-Q Delay" (2026-12-04): https://finance.yahoo.com/markets/stocks/articles/nvda-stock-drops-another-10-171158053.html
4. CNBC live blog, Huang testimony transcript (2026-12-04): https://www.cnbc.com/2026/12/04/jensen-huang-testimony-transcript-live-updates.html
5. Yahoo/24-7 Wall St, "HSBC Just Downgraded Nvidia and Cut Its Target to $170" (2026-11-14): https://finance.yahoo.com/markets/stocks/articles/hsbc-just-downgraded-nvidia-cut-170353729.html
6. TipRanks, Baird downgrade of Nvidia (2026-11-11): https://www.tipranks.com/news/why-nvidia-stock-was-downgraded-to-hold-by-a-top-analyst-and-price-target-halved-to-200
7. cnttrading daily market recap (2026-12-04): https://cnttrading.substack.com/p/daily-market-2026-12-04
8. Apple Newsroom, "Apple reports fourth quarter results" (2026-11-02): https://www.apple.com/newsroom/2026/11/apple-reports-fourth-quarter-results/
9. MacRumors, memory costs and December guidance (2026-11-02): https://www.macrumors.com/2026/11/02/apple-memory-costs-increase-december/
10. TradingView key facts on Apple (AI summary, Nov 2026): https://tradingview.com/news/tradingview:a60efb5a55fc3:0-key-facts-apple-revenue-12-7-10-outlook-app-store-growth-slows
11. Longbridge AAPL weekly recap (2026-12-05): https://longbridge.com/en/news/307819617
12. Electrek, Tesla Q3 2026 results (2026-10-21): https://electrek.co/2026/10/21/tesla-tsla-q3-2026-financial-results/
13. Longbridge TSLQ/Tesla weekly recap (2026-12-05): https://longbridge.com/en/news/307814975
14. TeslaNorth, 2026 shareholder meeting transcript (2026-12-03): https://teslanorth.com/2026/12/03/tesla-2026-shareholder-meeting-transcript-what-elon-musk-said/
15. Yahoo/TIKR, "Tesla Has 1.7 Million Customers Paying for FSD" (2026-12-05): https://finance.yahoo.com/markets/stocks/articles/tesla-1-7-million-customers-131114654.html
16. DataStudios, Microsoft Q1 FY27 results (2026-10-31): https://www.datastudios.org/post/microsoft-q1-fy27-results-azure-48-percent-33-2-billion-capex-45-2-billion
17. TradingKey, MSFT market mover (2026-12-04; AI-generated): https://www.tradingkey.com/news/market-movers/262335472-market-movers-msft-20261204
18. ad-hoc-news, "Microsoft Sinks as OpenAI Misses Targets..." (2026-12-05): https://www.ad-hoc-news.de/boerse/news/unternehmensnachrichten/microsoft-sinks-as-openai-misses-targets-and-an-outlook-outage-bites-into-cloud-growth/70648754
19. Amazon IR, "Amazon.com Announces Third Quarter Results" (2026-10-29): https://ir.aboutamazon.com/news-release/news-release-details/2026/Amazon-com-Announces-Third-Quarter-Results/default.aspx
20. IBTimes AU, "Amazon Stock Falls Despite Wall Street Cheering Trainium..." (2026-12-04): https://www.ibtimes.com.au/amazon-shares-fall-ai-chips-ergo-model-1879744
21. Investing.com, Rosenblatt reiterates $360 on Amazon (2026-12-02): https://www.investing.com/news/analyst-ratings/amazon-stock-price-target-reiterated-at-360-by-rosenblatt-on-aws-ai-progress-93CH-5061276

These failed with 403 (seen only as search snippets): the Benzinga Nvidia 10-Q piece, the Forbes Huang testimony piece, the AppleInsider $425 target piece and the finexus pages. Items marked [unconfirmed] rest on search-result summaries or AI-generated pages rather than a page I read in full.
