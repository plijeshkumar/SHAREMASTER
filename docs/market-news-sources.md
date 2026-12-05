# Market news reference websites (SharePulse)

_Compiled 5 December 2026 for SharePulse. **744 websites** that publish news, filings or data that move share prices. India-heavy (about 56%), plus global sources for US shares and the global factors behind Indian markets._

| Part | Section | Rows |
|---|---|---|
| A. India | 1. News & business media (national, sector trade press, regional-language incl. Malayalam) | #1–175 |
| A. India | 2. Official: regulators, exchanges, ministries | #176–266 |
| A. India | 3. Research, data, brokers, rating agencies, industry bodies | #267–362 |
| A. India | 4. Blogs, forums & social | #363–418 |
| B. Global | 1. News & business media | #419–543 |
| B. Global | 2. Official: regulators, central banks, exchanges, company IR | #544–626 |
| B. Global | 3. Research, data, ratings and brokers | #627–696 |
| B. Global | 4. Blogs, forums, newsletters, video, podcasts and social | #697–744 |

**Related:**
- [Market report 5 Dec 2026](market-report-2026-12-05.md). The latest news analysed for your watchlist.
- [`news_feeds.py`](../news_feeds.py). The 40 RSS feeds that the in-app **📰 Market News** page actually reads live. Feeds that were tested and failed are listed there with reasons.

**How the list was built:**
- Two research agents compiled it.
- India: every URL was requested over HTTP and 33 lesser-known sites were checked by web search.
- Global: about 30 lesser-known sites were checked by web search.
- Rows that couldn't be confirmed were dropped.
- No URL appears twice. Reddit, YouTube and X rows in Parts A and B are different channels or accounts.

**Access column:**
- Free.
- Free+Paywall: some stories free, premium analysis paid.
- Paywall.
- Login: a free account is needed.

**RSS column:** a dash ("—") means no feed was confirmed. It doesn't mean the site has none.

---

# Part A: India (#1–418)
### How to use these sources

- **Check the official filing before acting.** News headlines, TV tickers and social posts are second-hand. Confirm results, orders, fund-raises, pledges and management changes against the company's disclosure on NSE/BSE corporate announcements (rows in Section 2). For policy news, read the actual SEBI/RBI circular, PIB release or Gazette notification.
- **Mind the timing.** Exchange filings often go up during market hours, before the media writes them up. Macro data has fixed release calendars: MOSPI for CPI/IIP/GDP, CGA for the fiscal deficit, NSDL for FPI flows, AMFI for MF flows, SIAM/FADA/Vahan for auto sales.
- **Paywalls.** "Free+Paywall" means headlines and some stories are free but premium analysis needs a subscription. "Login" means a free account is needed.
- **RSS.** RSS URLs are listed only where the feed was confirmed to exist (most were fetched and checked to return XML). "—" means no feed was confirmed, not that none exists.
- **Be careful with tips.** Stock tips on Telegram, WhatsApp, YouTube, X and Instagram are a common route for pump-and-dump schemes. Under SEBI's 2024 rules on finfluencers, SEBI-regulated entities (brokers, advisers, MFs) may not associate with unregistered people who give advice or recommendations or make claims about returns. Check whether a "tip-giver" is a SEBI-registered Investment Adviser (IA) or Research Analyst (RA) on the SEBI website before trusting any recommendation. Creators listed in Section 4 are there for education and sentiment, not endorsed as advice.
- **Broker research is not neutral.** Brokers also earn from trading volumes and investment banking. Weigh target prices accordingly and compare across houses (for example via Trendlyne's consensus pages).
- **Regional-language sources** often break local stories first (Kerala banks and NBFCs, Gujarat SMEs, Tamil Nadu textiles and auto ancillaries) before national media picks them up.
- **Links change.** Section URLs (especially on Times Internet sites) get restructured from time to time. If a link breaks, start from the site's homepage.

### 1. News & business media

National business dailies and TV, general papers' business sections, wires, digital/startup media, sector trade media, and regional-language business news (Hindi, Gujarati, Marathi, Tamil, Telugu, Kannada, Bengali, Malayalam).

| # | Name | URL | Category | Access | RSS feed URL | Best for |
|---|---|---|---|---|---|---|
| 1 | The Economic Times (ET Markets) | https://economictimes.indiatimes.com/markets | National business daily | Free+Paywall | https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms | Live market news, stock-specific stories, broker calls |
| 2 | ET Prime | https://economictimes.indiatimes.com/prime | Long-form business journalism | Paywall | — | Deep-dive company and sector investigations |
| 3 | Moneycontrol | https://www.moneycontrol.com/news/business/ | Business news portal | Free+Paywall | https://www.moneycontrol.com/rss/latestnews.xml | Breaking corporate news, results, market live blogs |
| 4 | Mint (Livemint) | https://www.livemint.com/market | National business daily | Free+Paywall | https://www.livemint.com/rss/markets | Markets, economy, policy analysis |
| 5 | Business Standard | https://www.business-standard.com/markets | National business daily | Free+Paywall | https://www.business-standard.com/rss/markets-106.rss | Markets, banking, policy and corporate news |
| 6 | The Hindu BusinessLine | https://www.thehindubusinessline.com/markets/ | National business daily | Free+Paywall | https://www.thehindubusinessline.com/markets/feeder/default.rss | Markets, commodities, agri-business |
| 7 | Financial Express | https://www.financialexpress.com/market/ | National business daily | Free | — | Markets, economy, IPOs |
| 8 | CNBC-TV18 | https://www.cnbctv18.com/market/ | Business TV + web | Free | https://www.cnbctv18.com/commonfeeds/v1/cne/rss/market.xml | Live TV market coverage, management interviews, exclusive scoops |
| 9 | CNBC Awaaz | https://hindi.cnbctv18.com/ | Hindi business TV + web | Free | — | Hindi market news and stock calls |
| 10 | NDTV Profit | https://www.ndtvprofit.com/ | Business TV + web (formerly BQ Prime/BloombergQuint) | Free | — | Earnings, brokerage views, live market blog |
| 11 | Zee Business | https://www.zeebiz.com/ | Hindi/English business TV + web | Free | — | Retail-focused market coverage, results |
| 12 | ET Now | https://www.etnownews.com/markets | Business TV + web | Free | — | Live TV markets, CXO interviews |
| 13 | Business Today | https://www.businesstoday.in/markets | Business magazine + web | Free+Paywall | — | Markets, corporate, personal finance |
| 14 | Fortune India | https://www.fortuneindia.com/ | Business magazine | Free+Paywall | — | Corporate strategy, rankings |
| 15 | Forbes India | https://www.forbesindia.com/ | Business magazine | Free+Paywall | — | Corporate profiles, rich lists |
| 16 | Outlook Business | https://www.outlookbusiness.com/ | Business magazine | Free | — | Corporate and markets features |
| 17 | BusinessWorld | https://www.businessworld.in/ | Business magazine | Free | — | Corporate, BFSI, policy |
| 18 | Dalal Street Investment Journal (DSIJ) | https://www.dsij.in/ | Investment magazine | Free+Paywall | — | Stock ideas, technicals, market features |
| 19 | Capital Market | https://www.capitalmarket.com/ | Market news wire + magazine | Free+Paywall | — | Corporate announcements digest, results tables |
| 20 | Equitymaster | https://www.equitymaster.com/ | Investment research publisher | Free+Paywall | — | Stock analysis, editorials |
| 21 | Goodreturns | https://www.goodreturns.in/ | Personal finance & markets portal | Free | — | Gold/silver rates, markets, multilingual |
| 22 | Rediff Money | https://money.rediff.com/ | Markets portal | Free | — | Quick quotes, market news |
| 23 | Cogencis | https://www.cogencis.com/ | Financial newswire / terminal | Paywall | — | Real-time news for traders and treasuries |
| 24 | Informist | https://www.informistmedia.com/ | Financial newswire | Paywall | — | Real-time market-moving news and debt/forex |
| 25 | Press Trust of India (PTI) | https://www.ptinews.com/ | National news agency | Free+Paywall | — | Wire copy on corporate and policy news |
| 26 | ANI | https://www.aninews.in/category/business/ | National news agency | Free | — | Business wire stories |
| 27 | IANS | https://ianslive.in/ | National news agency | Free | — | Business wire stories |
| 28 | United News of India (UNI) | https://www.uniindia.com/ | National news agency | Free | — | Wire news incl. business |
| 29 | Times of India – Business | https://timesofindia.indiatimes.com/business | General newspaper business section | Free | https://timesofindia.indiatimes.com/rssfeeds/1898055.cms | Mass-market business news |
| 30 | The Hindu – Business | https://www.thehindu.com/business/ | General newspaper business section | Free+Paywall | https://www.thehindu.com/business/feeder/default.rss | Economy, policy, business |
| 31 | The Indian Express – Business | https://indianexpress.com/section/business/ | General newspaper business section | Free+Paywall | https://indianexpress.com/section/business/feed/ | Policy and economy reporting |
| 32 | Hindustan Times – Business | https://www.hindustantimes.com/business | General newspaper business section | Free | — | Business news |
| 33 | Deccan Herald – Business | https://www.deccanherald.com/business | General newspaper business section | Free | — | Business news, Karnataka companies |
| 34 | Deccan Chronicle – Business | https://www.deccanchronicle.com/business | General newspaper business section | Free | — | Business news, South India |
| 35 | The Tribune – Business | https://www.tribuneindia.com/news/business/ | General newspaper business section | Free | — | Business news, North India |
| 36 | The Telegraph – Business | https://www.telegraphindia.com/business/ | General newspaper business section | Free | — | Business news, East India |
| 37 | The New Indian Express – Business | https://www.newindianexpress.com/business | General newspaper business section | Free | — | Business news, South India |
| 38 | The Statesman – Business | https://www.thestatesman.com/business | General newspaper business section | Free | — | Business news |
| 39 | Free Press Journal – Business | https://www.freepressjournal.in/business | General newspaper business section | Free | — | Business, IPO and stock news |
| 40 | India Today – Business | https://www.indiatoday.in/business | General news business section | Free | — | Business news, explainers |
| 41 | News18 – Business | https://www.news18.com/business/ | General news business section | Free | — | Business, markets, personal finance |
| 42 | Firstpost – Business | https://www.firstpost.com/business/ | General news business section | Free | — | Business and economy analysis |
| 43 | Outlook India – Business | https://www.outlookindia.com/business | General news business section | Free | — | Business news |
| 44 | WION – Business & Economy | https://www.wionews.com/business-economy | General news business section | Free | — | India & global economy angle |
| 45 | Times Now – Business | https://www.timesnownews.com/business-economy | General news business section | Free | — | Business, personal finance |
| 46 | Republic – Business | https://www.republicworld.com/business | General news business section | Free | — | Business news |
| 47 | Telangana Today – Business | https://telanganatoday.com/business | Regional English daily business section | Free | — | Hyderabad/Telangana companies |
| 48 | The Print – Economy | https://theprint.in/category/economy/ | Digital news | Free | — | Economy and policy analysis |
| 49 | The Wire – Business & Economy | https://thewire.in/category/economy/all | Digital news | Free | — | Economy, critical policy coverage |
| 50 | Swarajya – Business | https://swarajyamag.com/section/business | Digital magazine | Free+Paywall | — | Infra, defence and business features |
| 51 | Inc42 | https://inc42.com/ | Startup & new-economy media | Free+Paywall | https://inc42.com/feed/ | Listed new-age tech stocks, startup funding |
| 52 | Entrackr | https://entrackr.com/ | Startup & new-economy media | Free | — | Startup financials, funding, IPO pipeline |
| 53 | YourStory | https://yourstory.com/ | Startup media | Free | — | Startup ecosystem news |
| 54 | VCCircle | https://www.vccircle.com/ | PE/VC deals media | Free+Paywall | — | Private equity, M&A, deal flow |
| 55 | The Ken | https://the-ken.com/ | Subscription business journalism | Paywall | — | Deep company analysis, India and SE Asia |
| 56 | The Morning Context | https://themorningcontext.com/ | Subscription business journalism | Paywall | — | Long-form business and markets stories |
| 57 | The Core | https://www.thecore.in/ | Digital business journalism | Free+Paywall | — | Business and economy reporting |
| 58 | Moneylife | https://www.moneylife.in/ | Investor-advocacy magazine | Free+Paywall | — | Investor protection, mis-selling, market irregularities |
| 59 | Finshots | https://finshots.in/ | Daily finance newsletter | Free | — | 3-minute explainers of business news |
| 60 | Trak.in | https://trak.in/ | Business & tech news blog | Free | https://trak.in/feed/ | Consumer business, banking, tech trends |
| 61 | MediaNama | https://www.medianama.com/ | Tech policy media | Free+Paywall | https://www.medianama.com/feed/ | Digital, telecom and fintech regulation |
| 62 | Bar & Bench | https://www.barandbench.com/ | Legal news | Free | — | Court rulings affecting companies (tax, NCLT, SC) |
| 63 | LiveLaw | https://www.livelaw.in/ | Legal news | Free+Paywall | — | Supreme Court/High Court judgments affecting listed companies |
| 64 | Taxscan | https://www.taxscan.in/ | Tax law news | Free+Paywall | — | GST/income-tax rulings |
| 65 | TaxGuru | https://taxguru.in/ | Tax & compliance portal | Free | https://taxguru.in/feed/ | Tax, GST, SEBI/MCA circular summaries |
| 66 | Taxmann | https://www.taxmann.com/ | Tax & corporate law publisher | Free+Paywall | — | Circulars, notifications, case law |
| 67 | ETAuto | https://auto.economictimes.indiatimes.com/ | Sector trade media – Auto | Free | — | Auto sales, EV, component makers |
| 68 | Autocar Professional | https://www.autocarpro.in/ | Sector trade media – Auto | Free | — | Monthly sales data, OEM and supplier news |
| 69 | Autocar India | https://www.autocarindia.com/ | Sector media – Auto | Free | — | Launches and car industry news |
| 70 | Rushlane | https://www.rushlane.com/ | Sector media – Auto | Free | https://www.rushlane.com/feed | Model-wise monthly sales breakdowns |
| 71 | Autopunditz | https://www.autopunditz.com/ | Sector media – Auto | Free | — | Detailed sales and production numbers |
| 72 | Team-BHP | https://www.team-bhp.com/ | Auto community + news | Free | — | Monthly sales analysis, owner sentiment |
| 73 | GaadiWaadi | https://gaadiwaadi.com/ | Sector media – Auto | Free | — | Sales data, launches |
| 74 | EVreporter | https://evreporter.com/ | Sector media – EV | Free | — | EV registrations, battery and charging industry |
| 75 | ETPharma | https://pharma.economictimes.indiatimes.com/ | Sector trade media – Pharma | Free | — | Pharma companies, USFDA, pricing |
| 76 | ETHealthWorld | https://health.economictimes.indiatimes.com/ | Sector trade media – Healthcare | Free | — | Hospitals, diagnostics, medtech |
| 77 | Pharmabiz | https://www.pharmabiz.com/ | Sector trade media – Pharma | Free+Paywall | — | Pharma regulation, CDSCO, industry |
| 78 | Express Pharma | https://www.expresspharma.in/ | Sector trade media – Pharma | Free | — | Pharma manufacturing and industry |
| 79 | Express Healthcare | https://www.expresshealthcare.in/ | Sector trade media – Healthcare | Free | — | Hospital and healthcare business |
| 80 | Medical Dialogues | https://medicaldialogues.in/ | Sector media – Healthcare/Pharma | Free | — | Drug approvals, NPPA pricing, pharma news |
| 81 | BioSpectrum India | https://www.biospectrumindia.com/ | Sector trade media – Biotech | Free | — | Biotech and life sciences |
| 82 | ETBFSI | https://bfsi.economictimes.indiatimes.com/ | Sector trade media – Banking/Insurance | Free | — | Banks, NBFCs, insurers, fintech |
| 83 | Banking Frontiers | https://bankingfrontiers.com/ | Sector trade media – Banking | Free+Paywall | — | Banking technology and management |
| 84 | ETEnergyWorld | https://energy.economictimes.indiatimes.com/ | Sector trade media – Energy | Free | — | Oil, gas, power, renewables |
| 85 | Mercom India | https://www.mercomindia.com/ | Sector trade media – Renewables | Free | https://www.mercomindia.com/feed | Solar/wind tenders, auctions, policy |
| 86 | Saur Energy International | https://www.saurenergy.com/ | Sector trade media – Renewables | Free | — | Solar industry and tenders |
| 87 | EQ International | https://www.eqmagpro.com/ | Sector trade media – Solar | Free | — | Solar industry news and tenders |
| 88 | Power Line | https://powerline.net.in/ | Sector trade media – Power | Free+Paywall | — | Power sector projects and policy |
| 89 | Petrowatch | https://www.petrowatch.com/ | Sector trade media – Oil & Gas | Paywall | — | Upstream/downstream oil and gas intelligence |
| 90 | ETInfra | https://infra.economictimes.indiatimes.com/ | Sector trade media – Infrastructure | Free | — | Roads, railways, ports, airports |
| 91 | Metro Rail News | https://www.metrorailnews.in/ | Sector trade media – Rail/Metro | Free | — | Metro and rail contracts, rolling stock orders |
| 92 | Construction World | https://www.constructionworld.in/ | Sector trade media – Construction | Free | — | EPC orders, cement, construction |
| 93 | NBM&CW | https://www.nbmcw.com/ | Sector trade media – Construction | Free | — | Construction equipment and infra projects |
| 94 | Indian Cement Review | https://www.indiancementreview.com/ | Sector trade media – Cement | Free | — | Cement capacity, prices, industry |
| 95 | ETRealty | https://realty.economictimes.indiatimes.com/ | Sector trade media – Real estate | Free | — | Housing sales, developers, REITs |
| 96 | Realty+ | https://www.rprealtyplus.com/ | Sector trade media – Real estate | Free | — | Real estate industry news |
| 97 | ETTelecom | https://telecom.economictimes.indiatimes.com/ | Sector trade media – Telecom | Free | — | Telecom operators, spectrum, TRAI |
| 98 | TelecomTalk | https://telecomtalk.info/ | Sector media – Telecom | Free | — | Tariffs, subscriber data, 5G rollout |
| 99 | Voice&Data | https://www.voicendata.com/ | Sector trade media – Telecom | Free | — | Telecom industry analysis |
| 100 | ETCIO | https://cio.economictimes.indiatimes.com/ | Sector trade media – IT | Free | — | Enterprise IT and IT services |
| 101 | Dataquest | https://www.dqindia.com/ | Sector trade media – IT | Free | — | IT services industry |
| 102 | Express Computer | https://www.expresscomputer.in/ | Sector trade media – IT | Free | — | Enterprise technology |
| 103 | Analytics India Magazine | https://analyticsindiamag.com/ | Sector media – AI/IT | Free | — | AI and IT services industry |
| 104 | TechCircle | https://www.techcircle.in/ | Sector media – Tech | Free | — | Tech companies, IT deals |
| 105 | Electronics For You | https://www.electronicsforu.com/ | Sector trade media – Electronics | Free | — | Electronics manufacturing, PLI |
| 106 | ETRetail | https://retail.economictimes.indiatimes.com/ | Sector trade media – Retail/FMCG | Free | — | FMCG, retail, quick commerce |
| 107 | Indian Retailer | https://www.indianretailer.com/ | Sector trade media – Retail | Free | — | Retail chains and consumer brands |
| 108 | ETBrandEquity | https://brandequity.economictimes.indiatimes.com/ | Sector trade media – Marketing/FMCG | Free | — | Ad spends, FMCG brand news |
| 109 | afaqs! | https://www.afaqs.com/ | Sector trade media – Media/Advertising | Free | — | Media, broadcasting, ad industry |
| 110 | exchange4media | https://www.exchange4media.com/ | Sector trade media – Media/Advertising | Free | — | TV, OTT, ad revenues |
| 111 | Storyboard18 | https://www.storyboard18.com/ | Sector trade media – Media/Advertising | Free | — | Brands, media business |
| 112 | Indiantelevision.com | https://www.indiantelevision.com/ | Sector trade media – Broadcasting | Free | — | Broadcasters, DTH, OTT |
| 113 | Sacnilk | https://www.sacnilk.com/ | Box-office data | Free | — | Daily box-office collections (multiplex stocks) |
| 114 | FnB News | https://www.fnbnews.com/ | Sector trade media – Food processing | Free | — | Food processing and FMCG regulation |
| 115 | Fibre2Fashion | https://www.fibre2fashion.com/ | Sector trade media – Textiles | Free+Paywall | — | Textile and apparel industry, cotton prices |
| 116 | Apparel Resources | https://apparelresources.com/ | Sector trade media – Apparel | Free | — | Apparel exports and manufacturing |
| 117 | The Indian Textile Journal | https://indiantextilejournal.com/ | Sector trade media – Textiles | Free | — | Textile industry |
| 118 | BigMint (formerly SteelMint) | https://www.bigmint.co/ | Sector data & media – Steel/Coal/Metals | Free+Paywall | — | Steel, iron ore, coal prices |
| 119 | mjunction | https://www.mjunction.in/ | Metals/coal e-marketplace + news | Free+Paywall | — | Steel and coal market intelligence |
| 120 | Chemical Weekly | https://www.chemicalweekly.com/ | Sector trade media – Chemicals | Paywall | — | Chemical prices and industry |
| 121 | Indian Chemical News | https://www.indianchemicalnews.com/ | Sector trade media – Chemicals | Free | — | Specialty chemicals industry |
| 122 | Chinimandi | https://www.chinimandi.com/ | Sector trade media – Sugar/Ethanol | Free | — | Sugar prices, ethanol policy |
| 123 | Krishi Jagran | https://krishijagran.com/ | Sector media – Agriculture | Free | — | Agri inputs, crops, fertilisers |
| 124 | Rural Voice | https://www.ruralvoice.in/ | Sector media – Agri/Rural | Free | — | Agri policy, MSP, rural economy |
| 125 | Commodities Control | https://www.commoditiescontrol.com/ | Commodity news & data | Free+Paywall | — | Agri commodity prices and arrivals |
| 126 | Agriwatch | https://www.agriwatch.com/ | Commodity research | Free+Paywall | — | Agri commodity research |
| 127 | Down To Earth | https://www.downtoearth.org.in/ | Environment & agriculture media | Free | — | Monsoon, climate, agriculture |
| 128 | Maritime Gateway | https://www.maritimegateway.com/ | Sector trade media – Ports/Shipping | Free | — | Ports, shipping, logistics |
| 129 | Live From A Lounge | https://www.livefromalounge.com/ | Sector media – Aviation | Free | — | Airline industry news and analysis |
| 130 | Network Thoughts | https://www.networkthoughts.com/ | Sector media – Aviation | Free | — | Airline network and traffic analysis |
| 131 | ETTravelWorld | https://travel.economictimes.indiatimes.com/ | Sector trade media – Travel | Free | — | Airlines, travel, tourism |
| 132 | Hotelier India | https://www.hotelierindia.com/ | Sector trade media – Hospitality | Free | — | Hotel industry |
| 133 | idrw.org | https://idrw.org/ | Sector media – Defence | Free | — | Defence procurement and indigenisation |
| 134 | Bharat Shakti | https://bharatshakti.in/ | Sector media – Defence | Free | — | Defence policy and contracts |
| 135 | ETGovernment | https://government.economictimes.indiatimes.com/ | Sector trade media – Govt/policy | Free | — | Government tenders and digital projects |
| 136 | ETLegalWorld | https://legal.economictimes.indiatimes.com/ | Sector trade media – Legal | Free | — | Corporate legal and regulatory news |
| 137 | Retail Jeweller India | https://retailjewellerindia.com/ | Sector trade media – Jewellery | Free | — | Jewellery retail and gold demand |
| 138 | Economic Times Hindi | https://hindi.economictimes.com/ | Hindi business news | Free | — | Hindi market and business news |
| 139 | Moneycontrol Hindi | https://hindi.moneycontrol.com/ | Hindi business news | Free | — | Hindi market news |
| 140 | Business Standard Hindi | https://hindi.business-standard.com/ | Hindi business news | Free | — | Hindi business and markets |
| 141 | Money9 | https://www.money9.com/ | Hindi/multilingual personal finance & markets (TV9) | Free | — | Personal finance and market news |
| 142 | Navbharat Times – Business | https://navbharattimes.indiatimes.com/business/articlelist/2279786.cms | Hindi daily business section | Free | — | Hindi business news |
| 143 | Dainik Bhaskar – Business | https://www.bhaskar.com/business/ | Hindi daily business section | Free | — | Hindi business news |
| 144 | Amar Ujala – Business | https://www.amarujala.com/business | Hindi daily business section | Free | — | Hindi business news |
| 145 | Live Hindustan – Business | https://www.livehindustan.com/business | Hindi daily business section | Free | — | Hindi business and stock news |
| 146 | Dainik Jagran – Business | https://www.jagran.com/business-hindi.html | Hindi daily business section | Free | — | Hindi business news |
| 147 | Aaj Tak – Business | https://www.aajtak.in/business | Hindi TV business section | Free | — | Hindi business news |
| 148 | Zee News Hindi – Business | https://zeenews.india.com/hindi/business | Hindi TV business section | Free | — | Hindi business news |
| 149 | ABP Live – Business | https://news.abplive.com/business | Hindi/English TV business section | Free | — | Business news |
| 150 | Divya Bhaskar – Business | https://www.divyabhaskar.co.in/business/ | Gujarati daily business section | Free | — | Gujarati business news |
| 151 | Gujarat Samachar | https://www.gujaratsamachar.com/ | Gujarati daily | Free | — | Gujarati business pages |
| 152 | Sandesh | https://www.sandesh.com/ | Gujarati daily | Free | — | Gujarati business news |
| 153 | Maharashtra Times – Business | https://maharashtratimes.com/business/articlelist/47416711.cms | Marathi daily business section | Free | — | Marathi business news |
| 154 | Lokmat – Business | https://www.lokmat.com/business/ | Marathi daily business section | Free | — | Marathi share-market news |
| 155 | Loksatta – Business (Arthasatta) | https://www.loksatta.com/business/ | Marathi daily business section | Free | — | Marathi markets and economy |
| 156 | eSakal | https://www.esakal.com/ | Marathi daily | Free | — | Marathi business (Arthavishwa) news |
| 157 | Dinamalar | https://www.dinamalar.com/ | Tamil daily | Free | — | Tamil business and share-market news |
| 158 | Dinamani – Business | https://www.dinamani.com/business | Tamil daily business section | Free | — | Tamil business news |
| 159 | Ananda Vikatan (Nanayam) | https://www.vikatan.com/ | Tamil magazine group | Free+Paywall | — | Tamil personal finance and markets (Nanayam Vikatan) |
| 160 | Hindu Tamil Thisai – Business | https://www.hindutamil.in/news/business | Tamil daily business section | Free | — | Tamil business news |
| 161 | Daily Thanthi – Business | https://www.dailythanthi.com/business | Tamil daily business section | Free | — | Tamil business news |
| 162 | Eenadu | https://www.eenadu.net/ | Telugu daily | Free | — | Telugu business pages |
| 163 | Sakshi | https://www.sakshi.com/ | Telugu daily | Free | — | Telugu business news |
| 164 | Prajavani – Business | https://www.prajavani.net/business | Kannada daily business section | Free | — | Kannada business news |
| 165 | Vijay Karnataka – Business | https://vijaykarnataka.com/business/articlelist/10738503.cms | Kannada daily business section | Free | — | Kannada business news |
| 166 | Anandabazar Patrika – Business | https://www.anandabazar.com/business | Bengali daily business section | Free | — | Bengali business news |
| 167 | Ei Samay – Business | https://eisamay.com/business | Bengali daily business section | Free | — | Bengali business news |
| 168 | Malayala Manorama – Business | https://www.manoramaonline.com/business.html | Malayalam daily business section | Free | — | Malayalam business news, Kerala companies |
| 169 | Manorama Sampadyam | https://www.manoramaonline.com/sampadyam.html | Malayalam personal-finance magazine | Free+Paywall | — | Malayalam investing and personal finance |
| 170 | Mathrubhumi – Money | https://www.mathrubhumi.com/money | Malayalam daily business section | Free | — | Malayalam markets and personal finance |
| 171 | Dhanam | https://dhanamonline.com/ | Malayalam business magazine | Free+Paywall | — | Kerala business, stock picks |
| 172 | Kerala Kaumudi – Business | https://keralakaumudi.com/news-360/business | Malayalam daily business section | Free | — | Kerala business news |
| 173 | Madhyamam – Business | https://www.madhyamam.com/business | Malayalam daily business section | Free | — | Malayalam business news |
| 174 | Asianet News – Money | https://www.asianetnews.com/money | Malayalam TV business section | Free | — | Malayalam business and gold rates |
| 175 | Samayam Malayalam – Business | https://malayalam.samayam.com/business/articlelist/56197560.cms | Malayalam digital business section | Free | — | Malayalam business news |

### 2. Official sources: regulators, exchanges, ministries

Primary sources. A company filing on NSE/BSE or a regulator circular is the ground truth that news stories are written from.

| # | Name | URL | Category | Access | RSS feed URL | Best for |
|---|---|---|---|---|---|---|
| 176 | National Stock Exchange (NSE) | https://www.nseindia.com/ | Exchange | Free | — | Quotes, F&O data, circulars, bulk/block deals |
| 177 | NSE corporate announcements | https://www.nseindia.com/companies-listing/corporate-filings-announcements | Exchange filings | Free | https://nsearchives.nseindia.com/content/RSS/Online_announcements.xml | Primary source for company disclosures |
| 178 | NSE Indices (Nifty Indices) | https://www.niftyindices.com/ | Index provider | Free | — | Index methodology, rebalancing, constituents |
| 179 | BSE | https://www.bseindia.com/ | Exchange | Free | — | Quotes, SME stocks, circulars |
| 180 | BSE corporate announcements | https://www.bseindia.com/corporates/ann.html | Exchange filings | Free | — | Results, board meetings, orders, disclosures |
| 181 | Asia Index (BSE indices) | https://www.asiaindex.co.in/ | Index provider | Free | — | Sensex/BSE index rebalancing |
| 182 | Multi Commodity Exchange (MCX) | https://www.mcxindia.com/ | Commodity exchange | Free | — | Gold, silver, crude, base-metal futures |
| 183 | NCDEX | https://www.ncdex.com/ | Agri commodity exchange | Free | — | Agri futures prices |
| 184 | Metropolitan Stock Exchange (MSE) | https://www.mseindia.com/ | Exchange | Free | — | Exchange notices |
| 185 | NSE International Exchange (NSE IX) | https://www.nseix.com/ | GIFT City exchange | Free | — | GIFT Nifty (pre-open market cue) |
| 186 | India INX | https://www.india-inx.com/ | GIFT City exchange | Free | — | International exchange data |
| 187 | Indian Energy Exchange (IEX) | https://www.iexindia.com/ | Power exchange | Free | — | Power prices and volumes |
| 188 | SEBI | https://www.sebi.gov.in/ | Market regulator | Free | https://www.sebi.gov.in/sebirss.xml | Circulars, orders, consultation papers |
| 189 | SEBI SCORES | https://scores.sebi.gov.in/ | Investor grievance portal | Login | — | Investor complaints against companies/brokers |
| 190 | Reserve Bank of India (RBI) | https://www.rbi.org.in/ | Central bank | Free | https://www.rbi.org.in/pressreleases_rss.xml | Policy rates, circulars, banking regulation |
| 191 | RBI DBIE (Database on Indian Economy) | https://data.rbi.org.in/ | Central bank data | Free | — | Credit growth, forex reserves, money supply |
| 192 | FBIL | https://www.fbil.org.in/ | Benchmark administrator | Free | — | Rupee reference rates, MIBOR, G-sec valuations |
| 193 | CCIL | https://www.ccilindia.com/ | Clearing corporation | Free | — | Bond/forex market data |
| 194 | Ministry of Finance | https://finmin.gov.in/ | Government ministry | Free | — | Fiscal policy, monthly economic review |
| 195 | Department of Economic Affairs | https://dea.gov.in/ | Government department | Free | — | Monthly economic report, borrowing |
| 196 | Union Budget | https://www.indiabudget.gov.in/ | Budget documents | Free | — | Budget speech, Economic Survey |
| 197 | Press Information Bureau (PIB) | https://pib.gov.in/ | Government press releases | Free | — | Cabinet decisions, ministry announcements |
| 198 | MOSPI | https://mospi.gov.in/ | Statistics ministry | Free | — | GDP, CPI inflation, IIP, PLFS jobs data |
| 199 | eSankhyiki (MOSPI data portal) | https://esankhyiki.mospi.gov.in/ | Statistics data portal | Free | — | Downloadable macro time series |
| 200 | Controller General of Accounts (CGA) | https://cga.nic.in/ | Government accounts | Free | — | Monthly fiscal deficit data |
| 201 | Office of the Economic Adviser (WPI) | https://eaindustry.nic.in/ | Statistics office | Free | — | Wholesale price inflation, core sector index |
| 202 | DGCI&S | https://www.dgciskol.gov.in/ | Trade statistics | Free | — | Detailed export/import statistics |
| 203 | Ministry of Commerce | https://www.commerce.gov.in/ | Government ministry | Free | — | Monthly trade data, FTAs |
| 204 | DGFT | https://www.dgft.gov.in/ | Foreign trade regulator | Free | — | Export/import policy notifications, curbs |
| 205 | DPIIT | https://dpiit.gov.in/ | Government department | Free | — | FDI data and policy, PLI schemes |
| 206 | GST Council | https://gstcouncil.gov.in/ | Tax body | Free | — | GST rate changes and meeting outcomes |
| 207 | CBIC | https://www.cbic.gov.in/ | Tax administration | Free | — | Customs duty and GST notifications |
| 208 | Income Tax Department | https://www.incometaxindia.gov.in/ | Tax administration | Free | — | Direct tax notifications |
| 209 | Competition Commission of India (CCI) | https://www.cci.gov.in/ | Competition regulator | Free | — | Merger approvals, penalty orders |
| 210 | IRDAI | https://irdai.gov.in/ | Insurance regulator | Free | — | Insurance premium data, regulations |
| 211 | PFRDA | https://www.pfrda.org.in/ | Pension regulator | Free | — | NPS rules and AUM |
| 212 | AMFI | https://www.amfiindia.com/ | Mutual fund industry body | Free | — | Monthly MF flows, SIP data, NAVs |
| 213 | NSDL FPI Monitor | https://www.fpi.nsdl.co.in/ | Depository data | Free | — | Daily/fortnightly foreign portfolio investor flows |
| 214 | NSDL | https://nsdl.co.in/ | Depository | Free | — | Demat statistics |
| 215 | CDSL | https://www.cdslindia.com/ | Depository | Free | — | Demat account statistics |
| 216 | IBBI | https://ibbi.gov.in/ | Insolvency regulator | Free | — | Insolvency cases and resolution data |
| 217 | NCLT | https://nclt.gov.in/ | Tribunal | Free | — | Insolvency and merger orders |
| 218 | Ministry of Corporate Affairs (MCA) | https://www.mca.gov.in/ | Company registrar | Free+Login | — | Company filings, director data |
| 219 | DIPAM | https://dipam.gov.in/ | Disinvestment department | Free | — | OFS, PSU stake sales, dividends |
| 220 | Government e-Marketplace (GeM) | https://gem.gov.in/ | Public procurement | Free | — | Government orders and tenders |
| 221 | NITI Aayog | https://www.niti.gov.in/ | Policy think tank (govt) | Free | — | Policy roadmaps by sector |
| 222 | Ministry of Railways | https://indianrailways.gov.in/ | Government ministry | Free | — | Rail freight data, capex, tenders |
| 223 | Ministry of Power | https://powermin.gov.in/ | Government ministry | Free | — | Power policy, tariffs |
| 224 | Central Electricity Authority (CEA) | https://cea.nic.in/ | Power authority | Free | — | Power generation and capacity data |
| 225 | Grid Controller of India (Grid-India) | https://grid-india.in/ | Grid operator | Free | — | Daily power demand and supply |
| 226 | CERC | https://cercind.gov.in/ | Power regulator | Free | — | Tariff and market regulations |
| 227 | MNRE | https://mnre.gov.in/ | Government ministry | Free | — | Renewable capacity, ALMM, solar policy |
| 228 | PPAC | https://ppac.gov.in/ | Petroleum data cell | Free | — | Fuel consumption, crude basket, under-recoveries |
| 229 | Ministry of Petroleum & Natural Gas | https://mopng.gov.in/ | Government ministry | Free | — | Oil and gas policy |
| 230 | PNGRB | https://www.pngrb.gov.in/ | Gas regulator | Free | — | City gas distribution, pipeline tariffs |
| 231 | Ministry of Coal | https://coal.gov.in/ | Government ministry | Free | — | Coal production and block auctions |
| 232 | Ministry of Mines | https://mines.gov.in/ | Government ministry | Free | — | Mineral auctions, production |
| 233 | Ministry of Steel | https://steel.gov.in/ | Government ministry | Free | — | Steel policy, safeguard duties |
| 234 | Department of Telecommunications (DoT) | https://dot.gov.in/ | Government department | Free | — | Spectrum, licensing, AGR |
| 235 | TRAI | https://www.trai.gov.in/ | Telecom regulator | Free | — | Monthly subscriber data, tariffs |
| 236 | Ministry of Civil Aviation | https://www.civilaviation.gov.in/ | Government ministry | Free | — | Aviation policy, UDAN |
| 237 | DGCA | https://www.dgca.gov.in/ | Aviation regulator | Free | — | Monthly airline traffic and market share |
| 238 | Airports Authority of India | https://www.aai.aero/ | Airport operator | Free | — | Airport traffic statistics |
| 239 | Ministry of Health & Family Welfare | https://mohfw.gov.in/ | Government ministry | Free | — | Health policy |
| 240 | CDSCO | https://cdsco.gov.in/ | Drug regulator | Free | — | Drug approvals, banned FDCs, quality alerts |
| 241 | NPPA | https://www.nppaindia.nic.in/ | Drug price regulator | Free | — | Drug price ceilings |
| 242 | Department of Pharmaceuticals | https://pharmaceuticals.gov.in/ | Government department | Free | — | Pharma PLI and policy |
| 243 | Ministry of Road Transport & Highways | https://morth.nic.in/ | Government ministry | Free | — | Highway construction, vehicle rules |
| 244 | Vahan Dashboard | https://vahan.parivahan.gov.in/vahan4dashboard/ | Vehicle registration data | Free | — | Daily vehicle registrations by maker (auto/EV) |
| 245 | NHAI | https://nhai.gov.in/ | Highways authority | Free | — | Highway project awards |
| 246 | Ministry of Ports, Shipping & Waterways | https://shipmin.gov.in/ | Government ministry | Free | — | Port traffic, shipbuilding policy |
| 247 | Ministry of Defence | https://www.mod.gov.in/ | Government ministry | Free | — | Defence procurement approvals |
| 248 | Ministry of Heavy Industries | https://heavyindustries.gov.in/ | Government ministry | Free | — | Auto PLI, EV subsidy schemes |
| 249 | MeitY | https://www.meity.gov.in/ | Government ministry | Free | — | Electronics PLI, semiconductor mission |
| 250 | Ministry of Textiles | https://texmin.nic.in/ | Government ministry | Free | — | Textile PLI, cotton policy |
| 251 | Department of Fertilizers | https://www.fert.nic.in/ | Government department | Free | — | Fertiliser subsidy and sales |
| 252 | Department of Agriculture & Farmers Welfare | https://agriwelfare.gov.in/ | Government department | Free | — | Kharif/rabi sowing, crop estimates |
| 253 | Department of Consumer Affairs – Price Monitoring | https://fcainfoweb.nic.in/ | Price monitoring | Free | — | Daily retail/wholesale food prices |
| 254 | Department of Food & Public Distribution | https://dfpd.gov.in/ | Government department | Free | — | Sugar, foodgrain policy |
| 255 | India Meteorological Department (IMD) | https://mausam.imd.gov.in/ | Weather agency | Free | — | Monsoon forecasts and rainfall (agri, FMCG, rural) |
| 256 | Labour Bureau | https://labourbureau.gov.in/ | Statistics office | Free | — | CPI for industrial workers |
| 257 | EPFO | https://www.epfindia.gov.in/ | Social security body | Free | — | Monthly payroll (formal jobs) data |
| 258 | NPCI | https://www.npci.org.in/ | Payments operator | Free | — | Monthly UPI and payments statistics |
| 259 | Sansad (Parliament of India) | https://sansad.in/ | Parliament | Free | — | Bills, parliamentary answers with sector data |
| 260 | e-Gazette of India | https://egazette.gov.in/ | Official gazette | Free | — | Final notifications of laws and duties |
| 261 | Supreme Court of India | https://www.sci.gov.in/ | Court | Free | — | Judgments affecting companies |
| 262 | Open Government Data Platform | https://www.data.gov.in/ | Government data portal | Free | — | Bulk government datasets |
| 263 | APEDA | https://apeda.gov.in/ | Export promotion (agri) | Free | — | Agri export data (rice etc.) |
| 264 | Rubber Board | https://rubberboard.gov.in/ | Commodity board | Free | — | Natural rubber prices (tyre stocks) |
| 265 | Tea Board of India | https://www.teaboard.gov.in/ | Commodity board | Free | — | Tea production and auction prices |
| 266 | Spices Board India | https://www.indianspices.com/ | Commodity board | Free | — | Spice prices and exports |

### 3. Research, data, brokers, rating agencies, industry bodies

Broker research portals, rating agencies, screeners and data tools, think tanks, and industry associations whose monthly numbers (auto sales, cement, sugar, MF flows) move sector stocks.

| # | Name | URL | Category | Access | RSS feed URL | Best for |
|---|---|---|---|---|---|---|
| 267 | Motilal Oswal | https://www.motilaloswal.com/ | Broker research | Free+Login | — | Sector and company research, results previews |
| 268 | ICICI Direct Research | https://www.icicidirect.com/research | Broker research | Free+Login | — | Stock picks, technical and F&O research |
| 269 | ICICI Securities | https://www.icicisecurities.com/ | Broker/investment bank | Free | — | Institutional research and economics |
| 270 | Kotak Securities (Kotak Neo) | https://www.kotakneo.com/ | Broker research | Free+Login | — | Research reports, market commentary |
| 271 | HDFC Securities | https://www.hdfcsec.com/ | Broker research | Free+Login | — | Research calls, results reviews |
| 272 | Axis Direct | https://simplehai.axisdirect.in/ | Broker research | Free+Login | — | Research reports |
| 273 | Sharekhan | https://www.sharekhan.com/ | Broker research | Free+Login | — | Research and stock ideas |
| 274 | Zerodha Varsity | https://zerodha.com/varsity/ | Investor education | Free | — | Learn markets, F&O, fundamentals |
| 275 | Zerodha Pulse | https://pulse.zerodha.com/ | News aggregator | Free | — | One-page feed of Indian market headlines |
| 276 | Groww | https://groww.in/ | Broker + market data | Free | — | Stock pages, IPO details, learning |
| 277 | Angel One | https://www.angelone.in/ | Broker research | Free+Login | — | Research and knowledge centre |
| 278 | IIFL Capital | https://www.iiflcapital.com/ | Broker research | Free+Login | — | Research and market news |
| 279 | Nuvama Wealth | https://www.nuvamawealth.com/ | Broker research | Free+Login | — | Institutional and retail research |
| 280 | JM Financial | https://www.jmfl.com/ | Investment bank/broker | Free | — | Research and investment banking |
| 281 | Anand Rathi | https://www.anandrathi.com/ | Broker research | Free+Login | — | Research and stock ideas |
| 282 | Prabhudas Lilladher | https://www.plindia.com/ | Broker research | Free+Login | — | Company and sector research |
| 283 | Geojit Financial Services | https://www.geojit.com/ | Broker research | Free+Login | — | Research reports |
| 284 | Emkay Global | https://www.emkayglobal.com/ | Broker research | Free+Login | — | Institutional research |
| 285 | Centrum Broking | https://www.centrum.co.in/ | Broker research | Free+Login | — | Institutional research |
| 286 | SBI Securities | https://www.sbisecurities.in/ | Broker research | Free+Login | — | Research reports |
| 287 | Religare Broking | https://www.religareonline.com/ | Broker research | Free+Login | — | Research and stock ideas |
| 288 | 5paisa | https://www.5paisa.com/ | Discount broker | Free+Login | — | Market news, stock pages |
| 289 | Upstox | https://upstox.com/ | Discount broker | Free+Login | — | Market news, learning |
| 290 | Dhan | https://dhan.co/ | Discount broker | Free+Login | — | Option trader tools |
| 291 | Choice Broking | https://choiceindia.com/ | Broker research | Free+Login | — | Research reports |
| 292 | Ventura Securities | https://www.venturasecurities.com/ | Broker research | Free+Login | — | Research reports |
| 293 | Ambit Capital | https://www.ambit.co/ | Investment bank/broker | Free+Login | — | Thematic and forensic accounting research |
| 294 | Marcellus Investment Managers | https://marcellus.in/ | PMS/fund house insights | Free | — | Newsletters on quality investing |
| 295 | Fyers | https://fyers.in/ | Discount broker | Free+Login | — | Charts and market tools |
| 296 | Sensibull | https://sensibull.com/ | Options analytics | Free+Paywall | — | Option chain, OI analysis, strategy builder |
| 297 | Opstra (Definedge) | https://opstra.definedge.com/ | Options analytics | Free+Login | — | Option strategies, IV charts |
| 298 | Definedge | https://www.definedge.com/ | Trading tools & education | Free+Paywall | — | Charting and technical tools |
| 299 | Quantsapp | https://www.quantsapp.com/ | Options analytics | Free+Paywall | — | OI analysis, F&O data |
| 300 | NSE Option Chain | https://www.nseindia.com/option-chain | Exchange derivatives data | Free | — | Official live option chain |
| 301 | NiftyTrader | https://www.niftytrader.in/ | Options & market data | Free+Paywall | — | OI charts, PCR, FII derivative data |
| 302 | Screener.in | https://www.screener.in/ | Stock screener | Free+Paywall | — | 10-year financials, custom screens, filings links |
| 303 | Tickertape | https://www.tickertape.in/ | Stock screener & data | Free+Paywall | — | Screens, valuations, MF data |
| 304 | Trendlyne | https://trendlyne.com/ | Stock data & alerts | Free+Paywall | — | Results, broker targets, insider/bulk deals |
| 305 | Tijori Finance | https://www.tijorifinance.com/ | Stock data | Free+Paywall | — | Business segments, concalls, sector data |
| 306 | Finology Ticker | https://ticker.finology.in/ | Stock data | Free+Paywall | — | Company financials and ratios |
| 307 | StockEdge | https://stockedge.com/ | Market analytics app | Free+Paywall | — | Scans, FII/DII data, deals |
| 308 | Chartink | https://chartink.com/ | Technical screener | Free+Paywall | — | Custom technical scans |
| 309 | MarketsMojo | https://www.marketsmojo.com/ | Stock ratings & data | Free+Paywall | — | Stock scores and results analysis |
| 310 | MarketSmith India | https://marketsmithindia.com/ | Stock research tool | Paywall | — | CAN SLIM style screens |
| 311 | smallcase | https://www.smallcase.com/ | Thematic portfolios | Free+Login | — | Model portfolios, themes |
| 312 | Moneycontrol Markets | https://www.moneycontrol.com/stocksmarketsindia/ | Market data | Free | — | Indices, gainers/losers, FII/DII |
| 313 | Chittorgarh.com | https://www.chittorgarh.com/ | IPO data | Free | — | IPO calendar, subscription, listing data |
| 314 | IPO Central | https://ipocentral.in/ | IPO data | Free | — | IPO news, GMP, DRHP tracking |
| 315 | InvestorGain | https://www.investorgain.com/ | IPO data | Free | — | IPO GMP and subscription status |
| 316 | Value Research | https://www.valueresearchonline.com/ | Fund & stock research | Free+Paywall | — | MF ratings, stock advisor |
| 317 | Morningstar India | https://www.morningstar.in/ | Fund research | Free | — | MF ratings and analysis |
| 318 | PrimeInvestor | https://primeinvestor.in/ | Independent research | Free+Paywall | — | MF and stock recommendations |
| 319 | Advisorkhoj | https://www.advisorkhoj.com/ | MF data | Free | — | Mutual fund returns and research |
| 320 | ACE Equity (Accord Fintech) | https://www.aceanalyser.com/ | Financial database | Paywall | — | Company financial database |
| 321 | Capitaline | https://www.capitaline.com/ | Financial database | Paywall | — | Company financial database |
| 322 | PRIME Database | https://www.primedatabase.com/ | Capital markets database | Free+Paywall | — | IPO, QIP, promoter holding data |
| 323 | CMIE | https://www.cmie.com/ | Economic data company | Free+Paywall | — | Unemployment, capex (CapEx database), Prowess |
| 324 | CMIE Economic Outlook | https://economicoutlook.cmie.com/ | Economic database | Paywall | — | Macro time series and forecasts |
| 325 | CRISIL | https://www.crisil.com/ | Rating & research | Free+Login | — | Ratings actions, sector research |
| 326 | ICRA | https://www.icra.in/ | Rating agency | Free+Login | — | Rating actions, sector outlooks |
| 327 | CareEdge (CARE Ratings) | https://www.careratings.com/ | Rating agency | Free | — | Rating actions, economics reports |
| 328 | India Ratings & Research | https://www.indiaratings.co.in/ | Rating agency | Free+Login | — | Rating actions, sector outlooks |
| 329 | Acuité Ratings | https://www.acuite.in/ | Rating agency | Free | — | Rating actions |
| 330 | Infomerics Ratings | https://www.infomerics.com/ | Rating agency | Free | — | Rating actions (SME issuers) |
| 331 | NIPFP | https://www.nipfp.org.in/ | Think tank – public finance | Free | — | Fiscal policy research |
| 332 | ICRIER | https://icrier.org/ | Think tank – economics | Free | — | Trade and economic research |
| 333 | NCAER | https://www.ncaer.org/ | Think tank – economics | Free | — | Business confidence, macro forecasts |
| 334 | Observer Research Foundation | https://www.orfonline.org/ | Think tank – policy | Free | — | Economy and geopolitics |
| 335 | CSEP | https://csep.org/ | Think tank – economics | Free | — | Economic policy research |
| 336 | IGIDR | https://www.igidr.ac.in/ | Research institute | Free | — | Macro and finance research |
| 337 | Takshashila Institution | https://takshashila.org.in/ | Think tank – public policy | Free | — | Policy, tech and geoeconomics |
| 338 | CEEW | https://www.ceew.in/ | Think tank – energy | Free | — | Energy transition research |
| 339 | IBEF | https://www.ibef.org/ | Govt-backed industry info | Free | — | Sector overviews and data |
| 340 | CII | https://www.cii.in/ | Industry body | Free | — | Industry surveys and policy asks |
| 341 | FICCI | https://ficci.in/ | Industry body | Free | — | Economic outlook survey |
| 342 | ASSOCHAM | https://www.assocham.org/ | Industry body | Free | — | Industry views and surveys |
| 343 | NASSCOM | https://nasscom.in/ | Industry body – IT | Free | — | IT industry outlook |
| 344 | SIAM | https://www.siam.in/ | Industry body – Auto | Free | — | Monthly vehicle wholesales data |
| 345 | FADA | https://fada.in/ | Industry body – Auto dealers | Free | — | Monthly vehicle retail sales |
| 346 | ACMA | https://www.acma.in/ | Industry body – Auto components | Free | — | Auto component industry data |
| 347 | COAI | https://www.coai.com/ | Industry body – Telecom | Free | — | Telecom operator positions |
| 348 | Indian Pharmaceutical Alliance | https://www.ipa-india.org/ | Industry body – Pharma | Free | — | Pharma industry reports |
| 349 | Indian Banks' Association | https://www.iba.org.in/ | Industry body – Banking | Free | — | Banking industry circulars |
| 350 | Cement Manufacturers' Association | https://www.cmaindia.org/ | Industry body – Cement | Free | — | Cement industry data |
| 351 | Solvent Extractors' Association | https://www.seaofindia.com/ | Industry body – Edible oils | Free | — | Edible oil imports data |
| 352 | ISMA (Indian Sugar & Bio-Energy Manufacturers Association) | https://www.ismaindia.org/ | Industry body – Sugar | Free | — | Sugar production estimates |
| 353 | Cotton Association of India | https://caionline.in/ | Industry body – Cotton | Free | — | Cotton crop estimates and prices |
| 354 | GJEPC | https://gjepc.org/ | Export council – Gems & jewellery | Free | — | Gem and jewellery export data |
| 355 | Pharmexcil | https://pharmexcil.com/ | Export council – Pharma | Free | — | Pharma export data |
| 356 | FIEO | https://www.fieo.org/ | Export federation | Free | — | Export outlook |
| 357 | ICEA | https://icea.org.in/ | Industry body – Electronics | Free | — | Mobile/electronics manufacturing data |
| 358 | CREDAI | https://credai.org/ | Industry body – Real estate | Free | — | Real estate industry views |
| 359 | ANAROCK | https://www.anarock.com/ | Real estate research | Free | — | Housing sales and launches data |
| 360 | Knight Frank India | https://www.knightfrank.co.in/ | Real estate research | Free | — | Office and residential market reports |
| 361 | PropEquity | https://www.propequity.in/ | Real estate data | Free+Paywall | — | Housing sales and inventory data |
| 362 | IBJA (gold/silver rates) | https://www.ibjarates.com/ | Bullion rates | Free | — | Daily benchmark gold/silver prices in India |

### 4. Blogs, forums & social

Community and creator sources. Useful for sentiment and learning, never as a reason to trade on their own.

| # | Name | URL | Category | Access | RSS feed URL | Best for |
|---|---|---|---|---|---|---|
| 363 | ValuePickr Forum | https://forum.valuepickr.com/ | Investor forum | Free | https://forum.valuepickr.com/latest.rss | Long company threads, small/midcap research |
| 364 | TradingQnA | https://tradingqna.com/ | Trader Q&A forum (Zerodha) | Free | https://tradingqna.com/latest.rss | Trading rules, taxation, F&O questions |
| 365 | r/IndianStreetBets | https://www.reddit.com/r/IndianStreetBets/ | Reddit community | Free | https://www.reddit.com/r/IndianStreetBets/.rss | Retail trader sentiment, memes |
| 366 | r/IndiaInvestments | https://www.reddit.com/r/IndiaInvestments/ | Reddit community | Free | https://www.reddit.com/r/IndiaInvestments/.rss | Long-term investing discussion |
| 367 | r/IndianStockMarket | https://www.reddit.com/r/IndianStockMarket/ | Reddit community | Free | — | Stock discussion |
| 368 | r/DalalStreetTalks | https://www.reddit.com/r/DalalStreetTalks/ | Reddit community | Free | https://www.reddit.com/r/DalalStreetTalks/.rss | Stock ideas and market chatter |
| 369 | r/personalfinanceindia | https://www.reddit.com/r/personalfinanceindia/ | Reddit community | Free | https://www.reddit.com/r/personalfinanceindia/.rss | Personal finance questions |
| 370 | r/FIREIndia | https://www.reddit.com/r/FIREIndia/ | Reddit community | Free | https://www.reddit.com/r/FIREIndia/.rss | Long-term investing and early retirement |
| 371 | Capitalmind | https://www.capitalmind.in/ | Blog / research (Deepak Shenoy) | Free+Paywall | — | Data-driven market and macro posts |
| 372 | freefincal | https://freefincal.com/ | Personal finance blog | Free | https://freefincal.com/feed/ | MF analysis, data-based investing |
| 373 | Safal Niveshak | https://www.safalniveshak.com/ | Value investing blog | Free | https://www.safalniveshak.com/feed/ | Value investing education |
| 374 | Subramoney | https://subramoney.com/ | Personal finance blog | Free | — | Behavioural investing essays |
| 375 | Stable Investor | https://www.stableinvestor.com/ | Investing blog | Free | — | Nifty valuation data, long-term investing |
| 376 | Jagoinvestor | https://www.jagoinvestor.com/ | Personal finance blog | Free | — | Personal finance and investing |
| 377 | BasuNivesh | https://www.basunivesh.com/ | Personal finance blog | Free | — | Debt funds, insurance, financial planning |
| 378 | OneMint | https://onemint.com/ | Personal finance blog | Free | — | Personal finance |
| 379 | Fundoo Professor (Sanjay Bakshi) | https://fundooprofessor.wordpress.com/ | Value investing blog | Free | https://fundooprofessor.wordpress.com/feed/ | Value investing essays |
| 380 | The Daily Brief by Zerodha | https://thedailybrief.zerodha.com/ | Newsletter (Substack) | Free | — | Daily business and market explainers |
| 381 | CA Rachana Ranade (YouTube) | https://www.youtube.com/@CARachanaRanade | YouTube channel | Free | — | Stock market basics, fundamental analysis |
| 382 | Pranjal Kamra (YouTube) | https://www.youtube.com/@pranjalkamra | YouTube channel | Free | — | Investing and stock analysis |
| 383 | Ankur Warikoo (YouTube) | https://www.youtube.com/@warikoo | YouTube channel | Free | — | Personal finance |
| 384 | Labour Law Advisor (YouTube) | https://www.youtube.com/@LabourLawAdvisor | YouTube channel | Free | — | Personal finance and tax |
| 385 | Asset Yogi (YouTube) | https://www.youtube.com/@AssetYogi | YouTube channel | Free | — | Personal finance and markets |
| 386 | Zerodha (YouTube) | https://www.youtube.com/@zerodhaonline | YouTube channel | Free | — | Market education, Markets by Zerodha |
| 387 | CNBC-TV18 (YouTube) | https://www.youtube.com/@CNBC-TV18 | YouTube channel | Free | — | Live market TV stream |
| 388 | NDTV Profit (YouTube) | https://www.youtube.com/@NDTVProfitIndia | YouTube channel | Free | — | Live market TV stream |
| 389 | Zee Business (YouTube) | https://www.youtube.com/@ZeeBusiness | YouTube channel | Free | — | Hindi live market TV |
| 390 | ET Now (YouTube) | https://www.youtube.com/@ETNOW | YouTube channel | Free | — | Live market TV |
| 391 | Moneycontrol (YouTube) | https://www.youtube.com/@moneycontrol | YouTube channel | Free | — | Market shows, interviews |
| 392 | NSE India (X) | https://x.com/NSEIndia | X account (official) | Free | — | Exchange announcements |
| 393 | BSE India (X) | https://x.com/BSEIndia | X account (official) | Free | — | Exchange announcements |
| 394 | SEBI (X) | https://x.com/SEBI_India | X account (official) | Free | — | Regulatory announcements |
| 395 | RBI (X) | https://x.com/RBI | X account (official) | Free | — | Policy and press releases |
| 396 | Ministry of Finance (X) | https://x.com/FinMinIndia | X account (official) | Free | — | Fiscal announcements |
| 397 | PIB India (X) | https://x.com/PIB_India | X account (official) | Free | — | Government announcements |
| 398 | Nithin Kamath (X) | https://x.com/Nithin0dha | X account (Zerodha founder) | Free | — | Brokerage industry and regulation views |
| 399 | Deepak Shenoy (X) | https://x.com/deepakshenoy | X account (Capitalmind) | Free | — | Market data charts |
| 400 | StockEdge (X) | https://x.com/mystockedge | X account (market-data app) | Free | — | FII/DII data, scans, market stats |
| 401 | Moneycontrol (X) | https://x.com/moneycontrolcom | X account (media) | Free | — | Breaking market news |
| 402 | CNBC-TV18 (X) | https://x.com/CNBCTV18Live | X account (media) | Free | — | Breaking market news |
| 403 | ET Markets (X) | https://x.com/ETMarkets | X account (media) | Free | — | Breaking market news |
| 404 | Akshat Shrivastava (YouTube) | https://www.youtube.com/@AkshatZayn | YouTube channel | Free | — | Macro and investing views |
| 405 | Markets by Zerodha (YouTube) | https://www.youtube.com/@marketsbyzerodha | YouTube channel | Free | — | Daily Brief videos, business explainers |
| 406 | CNBC Awaaz (YouTube) | https://www.youtube.com/@CNBCAwaaz | YouTube channel | Free | — | Hindi live market TV |
| 407 | Business Today (YouTube) | https://www.youtube.com/@BusinessToday | YouTube channel | Free | — | Business news videos |
| 408 | Pushkar Raj Thakur (YouTube) | https://www.youtube.com/@PushkarRajThakur | YouTube channel | Free | — | Hindi stock market education |
| 409 | Sunil Minglani (YouTube) | https://www.youtube.com/@SunilMinglani | YouTube channel | Free | — | Hindi technical analysis |
| 410 | Shankar Nath (YouTube) | https://www.youtube.com/@ShankarNath | YouTube channel | Free | — | Hindi personal finance |
| 411 | Z-Connect by Zerodha | https://zerodha.com/z-connect/ | Broker blog | Free | — | Regulatory changes explained, brokerage industry |
| 412 | StockEdge Blog | https://blog.stockedge.com/ | Market-data app blog | Free | — | Market studies, sector explainers |
| 413 | Alpha Ideas | https://alphaideas.in/ | Investing blog | Free | — | Indian market ideas and macro |
| 414 | Mint (X) | https://x.com/livemint | X account (media) | Free | — | Breaking business news |
| 415 | Business Standard (X) | https://x.com/bsindia | X account (media) | Free | — | Breaking business news |
| 416 | Zee Business (X) | https://x.com/ZeeBusiness | X account (media) | Free | — | Hindi market updates |
| 417 | CNBC Awaaz (X) | https://x.com/CNBC_Awaaz | X account (media) | Free | — | Hindi market updates |
| 418 | Zerodha (X) | https://x.com/zerodha | X account (broker) | Free | — | Exchange/regulatory changes for traders |

### Caveats

- All URLs were checked with automated HTTP requests on 2026-12-05. Some sites (for example NSE, Business Standard, Zee Business, NDTV Profit, MCA and several `.gov.in`/`.nic.in` sites) block automated clients or time out from outside India. They are well-known and kept on the list, but may need a normal browser.
- About 30 of the less-famous sources were also cross-checked by web search, including Dhanam, Kerala Kaumudi, Money9, Autopunditz, Network Thoughts, Chinimandi, Metro Rail News, Petrowatch, Retail Jeweller India, Banking Frontiers, Informist/Cogencis, Infomerics, IBJA, ISMA, CAI, FIEO, InvestorGain, NiftyTrader, The Daily Brief, Subramoney and the X/YouTube handles.
- X handles are given as `x.com/<handle>`. Personal accounts can change hands or be compromised; @Nithin0dha, for example, was briefly hijacked in Oct 2025. Treat any post that promises returns as suspect.
- Brickwork Ratings is deliberately excluded because SEBI cancelled its registration in 2022. S&P Global India PMI is excluded because it is a global source.


---

# Part B: Global (#419–744)

**Notes**
- Access: Free / Free+Paywall (metered or premium tier) / Paywall / Login (free registration).
- RSS: listed only where the feed URL is well known; "—" means not verified, not necessarily absent. Many sites change feeds without notice.
- Social accounts, Zero Hedge, Wccftech and similar are fast but noisy or sensational — confirm with a primary source (filing, central bank, wire) before acting.
- AnandTech is excluded: it stopped publishing in Aug 2024 and its article archive was removed in 2025.


### 1. News & business media

| # | Name | URL | Category | Region | Access | RSS feed URL | Best for |
|---|---|---|---|---|---|---|---|
| 419 | Reuters | https://www.reuters.com | Wire | Global | Free+Paywall | — | Fastest broad market, Fed, oil, China and company headlines |
| 420 | Reuters Breakingviews | https://www.reuters.com/breakingviews/ | Wire commentary | Global | Paywall | — | Short, sharp takes on deals and big-cap valuations |
| 421 | Associated Press – Business | https://apnews.com/business | Wire | US/Global | Free | — | Neutral macro and policy headlines (jobs, CPI, tariffs) |
| 422 | AFP | https://www.afp.com/en | Wire | Global (France) | Free+Paywall | — | Global/geopolitical wire coverage |
| 423 | Bloomberg | https://www.bloomberg.com | Wire/news | Global | Paywall | — | Market-moving scoops, rates, FX, commodities, mega-cap tech |
| 424 | Bloomberg Opinion | https://www.bloomberg.com/opinion | Commentary | Global | Paywall | — | Columnists on markets and Fed (incl. Matt Levine, John Authers) |
| 425 | Dow Jones Newswires | https://www.dowjones.com/professional/newswires/ | Wire | US/Global | Paywall | — | Institutional real-time headlines behind WSJ/Barron's |
| 426 | PR Newswire | https://www.prnewswire.com | Press-release wire | Global | Free | — | Official company announcements and earnings releases |
| 427 | Business Wire | https://www.businesswire.com | Press-release wire | Global | Free | — | Earnings releases (many S&P 500 firms incl. AMZN/AAPL use it) |
| 428 | GlobeNewswire | https://www.globenewswire.com | Press-release wire | Global | Free | — | Company press releases, small/mid caps |
| 429 | The Wall Street Journal | https://www.wsj.com | Newspaper | US | Paywall | https://feeds.a.dj.com/rss/RSSMarketsMain.xml | Scoops on Fed (Nick Timiraos), deals, Big Tech |
| 430 | CNBC | https://www.cnbc.com | TV/web | US | Free+Paywall | https://www.cnbc.com/id/100003114/device/rss/rss.html | Live US market coverage, CEO interviews, pre-market movers |
| 431 | MarketWatch | https://www.marketwatch.com | News | US | Free+Paywall | https://feeds.content.dowjones.io/public/rss/mw_topstories | Market wraps, movers, economic calendar |
| 432 | Barron's | https://www.barrons.com | Weekly/news | US | Paywall | — | Stock picks, earnings previews, weekend sentiment |
| 433 | Yahoo Finance | https://finance.yahoo.com | Portal/news | US | Free+Paywall | https://finance.yahoo.com/news/rssindex | Quotes, news aggregation, earnings calendar |
| 434 | Fox Business | https://www.foxbusiness.com | TV/web | US | Free | — | US policy/tariff-linked market news |
| 435 | Business Insider – Markets | https://www.businessinsider.com | News | US | Free+Paywall | — | Wall Street strategist notes and market stories |
| 436 | Axios Markets | https://www.axios.com/markets | News | US | Free | — | Brief, scannable macro and market items |
| 437 | Fortune | https://fortune.com | Magazine/web | US | Free+Paywall | https://fortune.com/feed/ | Corporate/CEO news, Fortune 500 tech |
| 438 | Forbes | https://www.forbes.com | Magazine/web | US | Free+Paywall | — | Business news; contributor quality varies |
| 439 | TheStreet | https://www.thestreet.com | News | US | Free+Paywall | — | Retail-investor-oriented market news |
| 440 | Investopedia – News | https://www.investopedia.com/markets-news-4427704 | News/education | US | Free | — | Plain-English market news and explainers |
| 441 | Benzinga | https://www.benzinga.com | News | US | Free+Paywall | — | Fast headlines, analyst rating changes, pre-market movers |
| 442 | Seeking Alpha – Market News | https://seekingalpha.com/market-news | News | US | Free+Paywall | https://seekingalpha.com/market_currents.xml | Rapid company/market news flashes |
| 443 | Investor's Business Daily | https://www.investors.com | News | US | Free+Paywall | — | Growth-stock technicals (CAN SLIM), leader lists |
| 444 | Kiplinger | https://www.kiplinger.com | Personal finance | US | Free+Paywall | — | Economic forecasts and investor-friendly outlooks |
| 445 | The Motley Fool | https://www.fool.com | News/analysis | US | Free+Paywall | — | Long-term-oriented stock commentary (promotional tone) |
| 446 | New York Times – Business | https://www.nytimes.com/section/business | Newspaper | US | Paywall | https://rss.nytimes.com/services/xml/rss/nyt/Business.xml | Policy, tech-regulation and economy coverage |
| 447 | Washington Post – Business | https://www.washingtonpost.com/business/ | Newspaper | US | Paywall | — | Washington policy impact on markets |
| 448 | CNN Business | https://www.cnn.com/business | News | US | Free | — | Mainstream market and economy news |
| 449 | MarketBeat | https://www.marketbeat.com | News/data | US | Free+Paywall | — | Analyst ratings, insider trades, earnings dates |
| 450 | Semafor | https://www.semafor.com | News | US/Global | Free | — | Business, media and geopolitics newsletters |
| 451 | Politico | https://www.politico.com | Policy news | US | Free+Paywall | — | Tariff, trade, tax and regulation policy that hits stocks |
| 452 | Morning Brew | https://www.morningbrew.com | Newsletter | US | Free | — | Quick daily business digest |
| 453 | Quartz | https://qz.com | News | US/Global | Free | — | Global business and economy stories |
| 454 | RealClearMarkets | https://www.realclearmarkets.com | Aggregator/opinion | US | Free | — | Curated market op-eds |
| 455 | Briefing.com | https://www.briefing.com | Market commentary | US | Free+Paywall | — | Intraday market commentary, economic calendar |
| 456 | Financial Times | https://www.ft.com | Newspaper | UK/Global | Paywall | — | Global markets, central banks, Big Tech and Europe |
| 457 | FT Alphaville | https://www.ft.com/alphaville | Blog | UK/Global | Login | — | Markets/finance insight, wonky macro |
| 458 | The Economist | https://www.economist.com | Magazine | UK/Global | Paywall | https://www.economist.com/finance-and-economics/rss.xml | Big-picture macro and geopolitics |
| 459 | The Guardian – Business | https://www.theguardian.com/business | Newspaper | UK | Free | https://www.theguardian.com/uk/business/rss | Free UK/global business live blogs |
| 460 | BBC – Business | https://www.bbc.com/news/business | Broadcaster | UK | Free | https://feeds.bbci.co.uk/news/business/rss.xml | Reliable global business headlines |
| 461 | City AM | https://www.cityam.com | Newspaper | UK | Free | — | London City markets news |
| 462 | The Telegraph – Business | https://www.telegraph.co.uk/business/ | Newspaper | UK | Paywall | — | UK economy, BoE, markets |
| 463 | This is Money | https://www.thisismoney.co.uk | News | UK | Free | — | UK markets and personal finance |
| 464 | Handelsblatt | https://www.handelsblatt.com | Newspaper | Germany | Paywall | — | German industry, autos, DAX (German language) |
| 465 | Les Echos | https://www.lesechos.fr | Newspaper | France | Paywall | — | French/eurozone business (French language) |
| 466 | Frankfurter Allgemeine Zeitung (FAZ) | https://www.faz.net | Newspaper | Germany | Free+Paywall | — | German economic policy (German language) |
| 467 | Il Sole 24 Ore | https://www.ilsole24ore.com | Newspaper | Italy | Free+Paywall | — | Italian markets, BTP spreads (Italian) |
| 468 | Expansión | https://www.expansion.com | Newspaper | Spain | Free+Paywall | — | Spanish markets (Spanish) |
| 469 | Euronews – Business | https://www.euronews.com/business | Broadcaster | Europe | Free | — | EU economy and policy |
| 470 | Politico Europe | https://www.politico.eu | Policy news | Europe | Free+Paywall | — | EU tech regulation (DMA/antitrust on AAPL/MSFT/AMZN), trade |
| 471 | Financial News (London) | https://www.fnlondon.com | News | UK | Paywall | — | Banking, asset management industry |
| 472 | Neue Zürcher Zeitung | https://www.nzz.ch | Newspaper | Switzerland | Paywall | — | Swiss/European finance, SNB (German) |
| 473 | Finanz und Wirtschaft | https://www.fuw.ch | Newspaper | Switzerland | Paywall | — | Swiss markets and global equities (German) |
| 474 | Börsen-Zeitung | https://www.boersen-zeitung.de | Newspaper | Germany | Paywall | — | German capital markets, ECB |
| 475 | Investors' Chronicle | https://www.investorschronicle.co.uk | Magazine | UK | Paywall | — | UK stock ideas |
| 476 | Proactive Investors | https://www.proactiveinvestors.com | News | UK/Global | Free | — | Small/mid-cap and resources company news |
| 477 | Nikkei Asia | https://asia.nikkei.com | News | Japan/Asia | Free+Paywall | — | Asian supply chains (TSMC, Apple suppliers), Japan, China |
| 478 | Nikkei (Japanese) | https://www.nikkei.com | Newspaper | Japan | Paywall | — | Japanese corporate scoops, BoJ (Japanese) |
| 479 | South China Morning Post – Business | https://www.scmp.com/business | Newspaper | Hong Kong | Free+Paywall | https://www.scmp.com/rss/92/feed | China economy, tech, Hang Seng |
| 480 | Caixin Global | https://www.caixinglobal.com | News | China | Paywall | — | Independent-leaning China economy and policy reporting |
| 481 | Yicai Global | https://www.yicaiglobal.com | News | China | Free | — | Chinese business news in English |
| 482 | The Straits Times – Business | https://www.straitstimes.com/business | Newspaper | Singapore | Free+Paywall | — | ASEAN markets |
| 483 | The Business Times (Singapore) | https://www.businesstimes.com.sg | Newspaper | Singapore | Free+Paywall | — | SGX, Asian business and REITs |
| 484 | CNA – Business | https://www.channelnewsasia.com/business | Broadcaster | Singapore | Free | — | Free Asian business headlines |
| 485 | Gulf News – Business | https://gulfnews.com/business | Newspaper | UAE | Free | — | Gulf economy, oil, markets |
| 486 | Al Arabiya English – Business | https://english.alarabiya.net/business | Broadcaster | Saudi Arabia/UAE | Free | — | Saudi/OPEC+ energy news |
| 487 | The National – Business | https://www.thenationalnews.com/business/ | Newspaper | UAE | Free | — | Gulf markets, oil, sovereign funds |
| 488 | Arab News | https://www.arabnews.com | Newspaper | Saudi Arabia | Free | — | Saudi economy, Aramco, OPEC |
| 489 | Al Jazeera – Economy | https://www.aljazeera.com/economy/ | Broadcaster | Qatar | Free | — | Geopolitical/economic shocks (Middle East) |
| 490 | The Korea Herald | https://www.koreaherald.com | Newspaper | South Korea | Free | — | Samsung, SK Hynix (HBM for NVDA), KOSPI |
| 491 | KED Global (Korea Economic Daily) | https://www.kedglobal.com | News | South Korea | Free+Paywall | — | Korean chip/battery industry scoops |
| 492 | The Japan Times – Business | https://www.japantimes.co.jp/business/ | Newspaper | Japan | Free+Paywall | — | Japan economy, yen, BoJ |
| 493 | Taipei Times – Business | https://www.taipeitimes.com/News/biz | Newspaper | Taiwan | Free | — | TSMC and Taiwan supply chain |
| 494 | Focus Taiwan (CNA) – Business | https://focustaiwan.tw/business | News agency | Taiwan | Free | — | Taiwan export orders, TSMC, Foxconn |
| 495 | The Edge Malaysia | https://theedgemalaysia.com | News | Malaysia | Free+Paywall | — | Malaysian/ASEAN markets, chip packaging |
| 496 | Australian Financial Review | https://www.afr.com | Newspaper | Australia | Paywall | — | Australia, iron ore, RBA, China demand |
| 497 | The Globe and Mail – Business | https://www.theglobeandmail.com/business/ | Newspaper | Canada | Paywall | — | Canadian markets, energy |
| 498 | Financial Post | https://financialpost.com | Newspaper | Canada | Free+Paywall | — | Canadian business, oil sands |
| 499 | Asia Times | https://asiatimes.com | News | Hong Kong/Asia | Free | — | Asia geopolitics and economy (opinionated) |
| 500 | The Verge | https://www.theverge.com | Tech media | US | Free+Paywall | https://www.theverge.com/rss/index.xml | Apple/Microsoft/Amazon product and policy news |
| 501 | TechCrunch | https://techcrunch.com | Tech media | US | Free | https://techcrunch.com/feed/ | Startups, AI funding, Big Tech |
| 502 | The Information | https://www.theinformation.com | Tech media | US | Paywall | — | Scoops on AI deals, cloud, OpenAI/MSFT/NVDA |
| 503 | Ars Technica | https://arstechnica.com | Tech media | US | Free+Paywall | https://feeds.arstechnica.com/arstechnica/index | Deep technical coverage, policy |
| 504 | Tom's Hardware | https://www.tomshardware.com | Tech media | US | Free | https://www.tomshardware.com/feeds/all | GPUs, CPUs, chip roadmaps (NVDA/AMD/INTC) |
| 505 | Wired | https://www.wired.com | Tech media | US | Free+Paywall | — | Tech industry features |
| 506 | Engadget | https://www.engadget.com | Tech media | US | Free | — | Consumer tech launches |
| 507 | DigiTimes | https://www.digitimes.com | Tech trade press | Taiwan | Paywall | — | Asian hardware supply-chain leaks (orders, AI servers) |
| 508 | TrendForce | https://www.trendforce.com | Tech research/news | Taiwan | Free+Paywall | — | DRAM/NAND/HBM prices, foundry share |
| 509 | Electrek | https://electrek.co | Tech/EV media | US | Free | https://electrek.co/feed/ | Tesla and EV news (often critical of TSLA) |
| 510 | InsideEVs | https://insideevs.com | EV media | US | Free | — | EV sales data and reviews |
| 511 | 9to5Mac | https://9to5mac.com | Apple media | US | Free | https://9to5mac.com/feed/ | Apple products, supply chain, rumours |
| 512 | MacRumors | https://www.macrumors.com | Apple media | US | Free | https://feeds.macrumors.com/MacRumors-All | Apple rumours and analyst notes (e.g. Kuo) |
| 513 | AppleInsider | https://appleinsider.com | Apple media | US | Free | — | Apple news and supply-chain reports |
| 514 | 9to5Google | https://9to5google.com | Tech media | US | Free | https://9to5google.com/feed/ | Alphabet/Android news |
| 515 | Stratechery | https://stratechery.com | Tech analysis | US/Taiwan | Free+Paywall | https://stratechery.com/feed/ | Strategic analysis of Big Tech business models |
| 516 | SemiAnalysis | https://semianalysis.com | Semiconductor research | US | Free+Paywall | https://newsletter.semianalysis.com/feed | AI chip/datacenter economics (NVDA, TSMC, hyperscaler capex) |
| 517 | The Register | https://www.theregister.com | Tech media | UK | Free | — | Enterprise IT, cloud, chips (sceptical tone) |
| 518 | ServeTheHome | https://www.servethehome.com | Tech media | US | Free | — | Server/AI hardware details |
| 519 | TechPowerUp | https://www.techpowerup.com | Tech media | Global | Free | — | GPU specs and leaks |
| 520 | The Next Platform | https://www.nextplatform.com | Tech media | US | Free | — | HPC/AI datacenter architecture |
| 521 | EE Times | https://www.eetimes.com | Trade press | US | Free | — | Semiconductor industry news |
| 522 | DatacenterDynamics | https://www.datacenterdynamics.com | Trade press | UK/Global | Free | — | Datacenter builds, power deals (AI capex) |
| 523 | Teslarati | https://www.teslarati.com | EV media | US | Free | — | Tesla news (bullish slant) |
| 524 | CleanTechnica | https://cleantechnica.com | Cleantech media | US | Free | — | EV/solar/battery industry |
| 525 | GeekWire | https://www.geekwire.com | Tech media | US (Seattle) | Free | — | Amazon and Microsoft local coverage |
| 526 | Platformer | https://www.platformer.news | Tech newsletter | US | Free+Paywall | — | Big Tech platforms and policy |
| 527 | Wccftech | https://wccftech.com | Tech media | Global | Free | — | Hardware leaks (rumour-heavy; verify) |
| 528 | VentureBeat | https://venturebeat.com | Tech media | US | Free | — | Enterprise AI news |
| 529 | OilPrice.com | https://oilprice.com | Energy media | US/Global | Free | https://oilprice.com/rss/main | Oil and gas news, geopolitics |
| 530 | S&P Global Commodity Insights (Platts) | https://www.spglobal.com/commodity-insights/en | Commodity pricing/news | Global | Free+Paywall | — | Benchmark oil/gas/metals pricing and news |
| 531 | Argus Media | https://www.argusmedia.com | Commodity pricing/news | UK/Global | Free+Paywall | — | Energy and commodity price assessments |
| 532 | Kitco | https://www.kitco.com | Metals media | Canada/Global | Free | — | Gold/silver prices and news |
| 533 | MINING.COM | https://www.mining.com | Mining media | Canada/Global | Free | https://www.mining.com/feed/ | Metals and mining news (copper, lithium) |
| 534 | Rigzone | https://www.rigzone.com | Energy media | US | Free | — | Oil and gas industry news |
| 535 | gCaptain | https://gcaptain.com | Shipping media | US | Free | — | Shipping disruptions (Red Sea, Hormuz, Panama) |
| 536 | Lloyd's List | https://www.lloydslist.com | Shipping media | UK | Paywall | — | Maritime trade intelligence |
| 537 | Energy Intelligence | https://www.energyintel.com | Energy media | US/Global | Paywall | — | OPEC and oil-industry intelligence |
| 538 | Natural Gas Intelligence | https://www.naturalgasintel.com | Energy media | US | Free+Paywall | — | US natural gas and LNG prices |
| 539 | World Oil | https://worldoil.com | Energy media | US | Free | — | Upstream oil industry news |
| 540 | Fastmarkets | https://www.fastmarkets.com | Commodity pricing | UK/Global | Paywall | — | Metals, battery materials pricing |
| 541 | Upstream | https://www.upstreamonline.com | Energy media | Norway/Global | Paywall | — | Oil and gas upstream scoops |
| 542 | ICIS | https://www.icis.com | Commodity pricing | UK/Global | Paywall | — | Chemicals, energy, LNG pricing |
| 543 | Mining Weekly | https://www.miningweekly.com | Mining media | South Africa | Free | — | Global mining industry news |

### 2. Official sources, regulators, central banks, exchanges and company IR

| # | Name | URL | Category | Region | Access | RSS feed URL | Best for |
|---|---|---|---|---|---|---|---|
| 544 | US SEC | https://www.sec.gov | Regulator | US | Free | https://www.sec.gov/news/pressreleases.rss | Enforcement, rules, press releases |
| 545 | SEC EDGAR full-text search | https://www.sec.gov/edgar/search/ | Filings database | US | Free | — | Search text of all 8-K/10-Q/13F filings since 2001 |
| 546 | SEC EDGAR – Latest filings | https://www.sec.gov/cgi-bin/browse-edgar?action=getcurrent | Filings database | US | Free | https://www.sec.gov/cgi-bin/browse-edgar?action=getcurrent&output=atom | Real-time stream of new filings |
| 547 | SEC EDGAR – NVIDIA filings (CIK 1045810) | https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001045810 | Company filings | US | Free | https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001045810&type=&dateb=&owner=include&count=40&output=atom | NVDA 10-K/10-Q/8-K, Form 4 insider sales |
| 548 | SEC EDGAR – Apple filings (CIK 320193) | https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000320193 | Company filings | US | Free | https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000320193&type=&dateb=&owner=include&count=40&output=atom | AAPL filings and insider forms |
| 549 | SEC EDGAR – Tesla filings (CIK 1318605) | https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001318605 | Company filings | US | Free | https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001318605&type=&dateb=&owner=include&count=40&output=atom | TSLA filings, Musk share transactions |
| 550 | SEC EDGAR – Microsoft filings (CIK 789019) | https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000789019 | Company filings | US | Free | https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000789019&type=&dateb=&owner=include&count=40&output=atom | MSFT filings |
| 551 | SEC EDGAR – Amazon filings (CIK 1018724) | https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001018724 | Company filings | US | Free | https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001018724&type=&dateb=&owner=include&count=40&output=atom | AMZN filings |
| 552 | NVIDIA Investor Relations | https://investor.nvidia.com | Company IR | US | Free | — | Earnings releases, call webcasts, guidance |
| 553 | Apple Investor Relations | https://investor.apple.com | Company IR | US | Free | — | Quarterly results and call webcasts |
| 554 | Tesla Investor Relations | https://ir.tesla.com | Company IR | US | Free | — | Quarterly deliveries, update letters |
| 555 | Microsoft Investor Relations | https://www.microsoft.com/en-us/investor | Company IR | US | Free | — | Earnings, Azure growth disclosures |
| 556 | Amazon Investor Relations | https://ir.aboutamazon.com | Company IR | US | Free | — | Earnings, AWS results, guidance |
| 557 | Alphabet Investor Relations | https://abc.xyz/investor/ | Company IR | US | Free | — | GOOGL earnings, capex |
| 558 | Meta Investor Relations | https://investor.atmeta.com | Company IR | US | Free | — | META earnings, AI capex guidance |
| 559 | TSMC Investor Relations | https://investor.tsmc.com | Company IR | Taiwan | Free | — | Monthly revenue (AI demand bellwether for NVDA/AAPL) |
| 560 | FINRA | https://www.finra.org | Regulator (SRO) | US | Free | — | Short interest, margin statistics, broker rules |
| 561 | CFTC | https://www.cftc.gov | Regulator | US | Free | — | Futures/derivatives regulation |
| 562 | CFTC Commitments of Traders | https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm | Data | US | Free | — | Weekly speculative positioning (oil, dollar, Treasuries, S&P) |
| 563 | Federal Reserve Board | https://www.federalreserve.gov | Central bank | US | Free | https://www.federalreserve.gov/feeds/press_all.xml | FOMC statements, minutes, speeches, H.4.1 balance sheet |
| 564 | FOMC meeting calendar | https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm | Calendar | US | Free | — | FOMC dates, statements, projections (dot plot) |
| 565 | FRED (St. Louis Fed) | https://fred.stlouisfed.org | Data | US | Free | — | 800k+ economic time series (yields, DXY proxies, oil, M2) |
| 566 | Federal Reserve Bank of New York | https://www.newyorkfed.org | Central bank | US | Free | — | SOFR, open-market operations, recession probability |
| 567 | Atlanta Fed GDPNow | https://www.atlantafed.org/cqer/research/gdpnow | Nowcast | US | Free | — | Real-time US GDP nowcast |
| 568 | US Department of the Treasury | https://home.treasury.gov | Government | US | Free | — | Sanctions, FX report, borrowing announcements |
| 569 | Treasury interest-rate statistics | https://home.treasury.gov/policy-issues/financing-the-government/interest-rate-statistics | Data | US | Free | — | Daily Treasury par yield curve |
| 570 | TreasuryDirect – Auctions | https://www.treasurydirect.gov/auctions/upcoming/ | Data | US | Free | — | Treasury auction schedule and results |
| 571 | Bureau of Labor Statistics | https://www.bls.gov | Statistics agency | US | Free | https://www.bls.gov/feed/bls_latest.rss | CPI, PPI, non-farm payrolls, JOLTS |
| 572 | Bureau of Economic Analysis | https://www.bea.gov | Statistics agency | US | Free | — | GDP, PCE inflation (Fed's preferred gauge) |
| 573 | US Census Bureau – Economic Indicators | https://www.census.gov/economic-indicators/ | Statistics agency | US | Free | — | Retail sales, housing starts, durable goods, trade balance |
| 574 | US Dept. of Labor – Weekly Claims | https://oui.doleta.gov/unemploy/claims.asp | Data | US | Free | — | Weekly jobless claims data |
| 575 | Energy Information Administration (EIA) | https://www.eia.gov | Statistics agency | US | Free | https://www.eia.gov/rss/todayinenergy.xml | Oil/gas inventories, STEO forecasts |
| 576 | EIA Weekly Petroleum Status Report | https://www.eia.gov/petroleum/supply/weekly/ | Data | US | Free | — | Wednesday crude inventory report (moves oil) |
| 577 | USDA WASDE | https://www.usda.gov/oce/commodity/wasde | Data | US | Free | — | Monthly crop supply/demand (food inflation) |
| 578 | Office of the US Trade Representative | https://ustr.gov | Government | US | Free | — | Tariffs, Section 301, trade deals |
| 579 | Commerce Dept. Bureau of Industry and Security | https://www.bis.doc.gov | Government | US | Free | — | Chip export controls to China (critical for NVDA) |
| 580 | The White House – Presidential Actions | https://www.whitehouse.gov/presidential-actions/ | Government | US | Free | — | Executive orders on tariffs, trade, tech |
| 581 | Federal Register | https://www.federalregister.gov | Government | US | Free | — | Official text of rules, tariffs, export controls |
| 582 | Congressional Budget Office | https://www.cbo.gov | Government | US | Free | — | Deficit/debt projections (bond supply) |
| 583 | Federal Trade Commission | https://www.ftc.gov | Regulator | US | Free | — | Antitrust actions vs Amazon/Microsoft, merger reviews |
| 584 | DOJ Antitrust Division | https://www.justice.gov/atr | Regulator | US | Free | — | Antitrust cases (Apple, Google) |
| 585 | NHTSA | https://www.nhtsa.gov | Regulator | US | Free | — | Tesla recalls and Autopilot/FSD investigations |
| 586 | ISM (Institute for Supply Management) | https://www.ismworld.org | Survey data | US | Free+Login | — | Manufacturing/Services PMIs |
| 587 | University of Michigan Surveys of Consumers | https://www.sca.isr.umich.edu | Survey data | US | Free | — | Consumer sentiment, inflation expectations |
| 588 | ADP National Employment Report | https://adpemploymentreport.com | Private data | US | Free | — | Private payrolls preview before BLS jobs report |
| 589 | NYSE | https://www.nyse.com | Exchange | US | Free | — | Listings, market status, trading halts |
| 590 | Nasdaq | https://www.nasdaq.com | Exchange/portal | US | Free | — | Quotes, earnings calendar, news |
| 591 | Nasdaq Trader – Trading Halts | https://www.nasdaqtrader.com/trader.aspx?id=TradeHalts | Exchange data | US | Free | — | Real-time trading halts |
| 592 | CME Group | https://www.cmegroup.com | Exchange | US | Free | — | Futures on S&P, Treasuries, oil, FX |
| 593 | CME FedWatch Tool | https://www.cmegroup.com/markets/interest-rates/cme-fedwatch-tool.html | Exchange data | US | Free | — | Market-implied Fed rate probabilities |
| 594 | ICE (Intercontinental Exchange) | https://www.ice.com | Exchange | US/UK | Free | — | Brent crude futures, US Dollar Index (DXY) futures |
| 595 | European Central Bank | https://www.ecb.europa.eu | Central bank | Eurozone | Free | https://www.ecb.europa.eu/rss/press.html | ECB rate decisions, euro FX reference rates |
| 596 | Bank of England | https://www.bankofengland.co.uk | Central bank | UK | Free | — | BoE rate decisions, gilt market operations |
| 597 | Bank of Japan | https://www.boj.or.jp/en/ | Central bank | Japan | Free | — | BoJ policy (yen carry-trade risk) |
| 598 | People's Bank of China | https://www.pbc.gov.cn/en/3688006/index.html | Central bank | China | Free | — | Yuan fixing, LPR, stimulus measures |
| 599 | Swiss National Bank | https://www.snb.ch | Central bank | Switzerland | Free | — | SNB policy, franc |
| 600 | Bank of Canada | https://www.bankofcanada.ca | Central bank | Canada | Free | — | BoC policy |
| 601 | Reserve Bank of Australia | https://www.rba.gov.au | Central bank | Australia | Free | — | RBA policy (China/commodity proxy) |
| 602 | Bank for International Settlements | https://www.bis.org | International org | Switzerland | Free | — | Global liquidity, central-bank research |
| 603 | International Monetary Fund | https://www.imf.org | International org | Global | Free | — | World Economic Outlook, country reports |
| 604 | World Bank | https://www.worldbank.org | International org | Global | Free | — | Global growth outlook, commodity price data (Pink Sheet) |
| 605 | OECD | https://www.oecd.org | International org | Global | Free | — | Economic outlook, leading indicators |
| 606 | World Trade Organization | https://www.wto.org | International org | Global | Free | — | Trade disputes, trade forecasts |
| 607 | OPEC | https://www.opec.org | International org | Austria/Global | Free | — | Monthly Oil Market Report, OPEC+ decisions |
| 608 | International Energy Agency | https://www.iea.org | International org | France/Global | Free+Paywall | — | Oil Market Report, energy demand outlook |
| 609 | Eurostat | https://ec.europa.eu/eurostat | Statistics agency | EU | Free | — | Eurozone CPI, GDP, unemployment |
| 610 | Office for National Statistics | https://www.ons.gov.uk | Statistics agency | UK | Free | — | UK CPI, GDP, labour |
| 611 | Destatis | https://www.destatis.de/EN/ | Statistics agency | Germany | Free | — | German inflation, industrial output |
| 612 | Japan Ministry of Finance | https://www.mof.go.jp/english/ | Government | Japan | Free | — | FX intervention data, JGB issuance |
| 613 | National Bureau of Statistics of China | https://www.stats.gov.cn/english/ | Statistics agency | China | Free | — | China GDP, PMI, industrial output, CPI |
| 614 | China Ministry of Commerce | http://english.mofcom.gov.cn | Government | China | Free | — | China tariff/export-control responses (e.g. rare earths) |
| 615 | European Commission – Competition | https://competition-policy.ec.europa.eu | Regulator | EU | Free | — | EU antitrust/DMA cases vs Big Tech |
| 616 | ESMA | https://www.esma.europa.eu | Regulator | EU | Free | — | EU securities regulation |
| 617 | UK Financial Conduct Authority | https://www.fca.org.uk | Regulator | UK | Free | — | UK market regulation, short positions |
| 618 | Hong Kong Exchanges and Clearing (HKEX) | https://www.hkex.com.hk | Exchange | Hong Kong | Free | — | HK listings, Stock Connect flows |
| 619 | Singapore Exchange (SGX) | https://www.sgx.com | Exchange | Singapore | Free | — | SGX listings, Asian futures |
| 620 | London Stock Exchange | https://www.londonstockexchange.com | Exchange | UK | Free | — | RNS announcements, FTSE data |
| 621 | Deutsche Börse | https://www.deutsche-boerse.com | Exchange | Germany | Free | — | DAX, Eurex |
| 622 | Euronext | https://www.euronext.com | Exchange | EU | Free | — | CAC 40, AEX (ASML) listings |
| 623 | Japan Exchange Group / Tokyo Stock Exchange | https://www.jpx.co.jp/english/ | Exchange | Japan | Free | — | TSE data, investor flow by type |
| 624 | Taiwan Stock Exchange | https://www.twse.com.tw/en/ | Exchange | Taiwan | Free | — | TSMC trading, foreign flows into Taiwan |
| 625 | Shanghai Stock Exchange | https://english.sse.com.cn | Exchange | China | Free | — | China A-share market data |
| 626 | Korea Exchange | https://global.krx.co.kr | Exchange | South Korea | Free | — | KOSPI data (Samsung, SK Hynix) |

### 3. Research, data, ratings and brokers

| # | Name | URL | Category | Region | Access | RSS feed URL | Best for |
|---|---|---|---|---|---|---|---|
| 627 | S&P Global Ratings | https://www.spglobal.com/ratings | Credit ratings | US/Global | Free+Login | — | Sovereign/corporate rating actions |
| 628 | S&P Dow Jones Indices | https://www.spglobal.com/spdji/en/ | Index provider | US | Free | — | S&P 500 rebalances, index additions |
| 629 | S&P Global PMI | https://www.pmi.spglobal.com | Survey data | Global | Free+Login | — | Global/China (Caixin) PMI releases |
| 630 | Moody's | https://www.moodys.com | Credit ratings | US/Global | Free+Login | — | Rating actions (e.g. US sovereign) |
| 631 | Fitch Ratings | https://www.fitchratings.com | Credit ratings | US/UK | Free+Login | — | Rating actions, sector outlooks |
| 632 | MSCI | https://www.msci.com | Index provider | US/Global | Free | — | MSCI index reviews (EM/India weightings, passive flows) |
| 633 | FTSE Russell | https://www.lseg.com/en/ftse-russell | Index provider | UK/Global | Free | — | Russell reconstitution, FTSE index reviews |
| 634 | LSEG Data & Analytics (ex-Refinitiv) | https://www.lseg.com/en/data-analytics | Data vendor | UK/Global | Paywall | — | Terminal-grade data (Workspace), I/B/E/S estimates |
| 635 | Morningstar | https://www.morningstar.com | Research | US | Free+Paywall | — | Fair-value estimates, fund flows |
| 636 | Zacks Investment Research | https://www.zacks.com | Research | US | Free+Paywall | — | Earnings-estimate revisions, Zacks Rank |
| 637 | FactSet Insight | https://insight.factset.com | Research blog | US | Free | — | Weekly S&P 500 earnings season stats (John Butters) |
| 638 | Koyfin | https://www.koyfin.com | Data platform | US | Free+Paywall | — | Charting, estimates, macro dashboards |
| 639 | TradingView | https://www.tradingview.com | Charting/data | US/UK | Free+Paywall | — | Charts for global indices, FX, commodities |
| 640 | Finviz | https://finviz.com | Screener/data | US | Free+Paywall | — | Heat maps, screeners, news per ticker |
| 641 | Macrotrends | https://www.macrotrends.net | Historical data | US | Free | — | Long-run price and fundamentals history |
| 642 | StockAnalysis | https://stockanalysis.com | Data | US | Free+Paywall | — | Clean financials, IPO calendar |
| 643 | Investing.com | https://www.investing.com | Data/news portal | Global | Free+Paywall | https://www.investing.com/rss/news.rss | Economic calendar, global quotes |
| 644 | Trading Economics | https://tradingeconomics.com | Macro data | Global | Free+Paywall | — | Country macro indicators and forecasts |
| 645 | Earnings Whispers | https://www.earningswhispers.com | Earnings calendar | US | Free+Login | — | Earnings dates and whisper numbers |
| 646 | Unusual Whales | https://unusualwhales.com | Options flow data | US | Free+Paywall | — | Options flow, dark pool, congress trades |
| 647 | OpenInsider | http://openinsider.com | Insider data | US | Free | — | SEC Form 4 insider buys/sells screener |
| 648 | WhaleWisdom | https://whalewisdom.com | 13F data | US | Free+Paywall | — | Hedge-fund 13F holdings |
| 649 | Dataroma | https://www.dataroma.com | 13F data | US | Free | — | Superinvestor portfolios |
| 650 | Cboe – VIX | https://www.cboe.com/tradable_products/vix/ | Exchange data | US | Free | — | VIX volatility index (global risk gauge) |
| 651 | AAII Sentiment Survey | https://www.aaii.com/sentimentsurvey | Sentiment | US | Free+Login | — | Weekly retail bull/bear sentiment |
| 652 | CNN Fear & Greed Index | https://www.cnn.com/markets/fear-and-greed | Sentiment | US | Free | — | Composite US risk sentiment gauge |
| 653 | Goldman Sachs Insights | https://www.goldmansachs.com/insights | Bank research | US | Free | — | Public macro and markets research |
| 654 | J.P. Morgan Guide to the Markets | https://am.jpmorgan.com/us/en/asset-management/adv/insights/market-insights/guide-to-the-markets/ | Asset manager research | US | Free | — | Quarterly chartbook of markets/macro |
| 655 | Morgan Stanley Ideas | https://www.morganstanley.com/ideas | Bank research | US | Free | — | Public thematic research |
| 656 | BlackRock Investment Institute | https://www.blackrock.com/corporate/insights/blackrock-investment-institute | Asset manager research | US | Free | — | Weekly commentary, global outlook |
| 657 | Vanguard | https://www.vanguard.com | Asset manager research | US | Free | — | Economic and market outlook |
| 658 | Charles Schwab – Learn/Insights | https://www.schwab.com/learn | Broker research | US | Free | — | Liz Ann Sonders/Schwab market commentary |
| 659 | Fidelity Viewpoints | https://www.fidelity.com/viewpoints | Broker research | US | Free | — | Market and sector outlooks |
| 660 | ARK Invest Research | https://www.ark-invest.com/research | Asset manager research | US | Free | — | Bullish disruptive-tech theses (TSLA, AI) |
| 661 | Polymarket | https://polymarket.com | Prediction market | Global | Free | — | Event odds (elections, Fed, geopolitics) |
| 662 | Kalshi | https://kalshi.com | Prediction market | US | Free+Login | — | CFTC-regulated odds on Fed, CPI, recession |
| 663 | Bank of America Institute | https://institute.bankofamerica.com | Bank research | US | Free | — | Consumer-spending card data |
| 664 | Apollo Academy (Torsten Slok) | https://www.apolloacademy.com | Asset manager research | US | Free | — | Daily Spark macro charts |
| 665 | Yardeni Research | https://yardeni.com | Research | US | Free+Paywall | — | Earnings and valuation charts |
| 666 | The Conference Board | https://www.conference-board.org | Research | US | Free+Paywall | — | Consumer confidence, Leading Economic Index |
| 667 | World Gold Council | https://www.gold.org | Industry research | UK/Global | Free | — | Gold demand, central-bank buying, ETF flows |
| 668 | Baker Hughes Rig Count | https://rigcount.bakerhughes.com | Industry data | US | Free | — | Weekly oil/gas rig count |
| 669 | Counterpoint Research | https://www.counterpointresearch.com | Tech research | Global | Free+Paywall | — | Smartphone (iPhone) share and shipments |
| 670 | IDC | https://www.idc.com | Tech research | US | Free+Paywall | — | PC/smartphone shipments, IT spending |
| 671 | Gartner Newsroom | https://www.gartner.com/en/newsroom | Tech research | US | Free | — | PC shipments, semiconductor and cloud forecasts |
| 672 | Cox Automotive | https://www.coxautoinc.com | Auto data | US | Free | — | US EV sales estimates, auto market |
| 673 | Barchart | https://www.barchart.com | Data | US | Free+Paywall | — | Futures, options and commodity quotes |
| 674 | Market Chameleon | https://marketchameleon.com | Options data | US | Free+Paywall | — | Implied moves around earnings |
| 675 | GuruFocus | https://www.gurufocus.com | Research/data | US | Free+Paywall | — | Valuation metrics, guru holdings |
| 676 | Simply Wall St | https://simplywall.st | Research/data | Australia | Free+Paywall | — | Visual fundamentals snapshots |
| 677 | TIKR | https://www.tikr.com | Data platform | US | Free+Paywall | — | Global fundamentals and estimates |
| 678 | Quiver Quantitative | https://www.quiverquant.com | Alternative data | US | Free+Paywall | — | Congress trades, lobbying, alt data |
| 679 | Capitol Trades | https://www.capitoltrades.com | Alternative data | US/UK | Free | — | US politicians' stock trades |
| 680 | Fintel | https://fintel.io | Ownership data | US | Free+Paywall | — | Institutional ownership, short interest |
| 681 | YCharts | https://ycharts.com | Data platform | US | Paywall | — | Fundamental and economic charts |
| 682 | StockCharts | https://stockcharts.com | Charting | US | Free+Paywall | — | Technical analysis, breadth indicators |
| 683 | Portfolio Visualizer | https://www.portfoliovisualizer.com | Analytics | US | Free+Paywall | — | Backtests, factor analysis |
| 684 | Forex Factory – Calendar | https://www.forexfactory.com/calendar | Economic calendar | US/Global | Free | — | Global macro event calendar with impact ratings |
| 685 | Freightos Baltic Index (FBX) | https://fbx.freightos.com | Shipping data | Global | Free | — | Container freight rates (supply-chain stress) |
| 686 | Drewry | https://www.drewry.co.uk | Shipping research | UK | Free+Paywall | — | World Container Index |
| 687 | Baltic Exchange | https://www.balticexchange.com | Shipping data | UK | Free+Paywall | — | Baltic Dry Index (global trade proxy) |
| 688 | SpotGamma | https://spotgamma.com | Options analytics | US | Free+Paywall | — | Dealer gamma levels for S&P/NVDA/TSLA |
| 689 | Interactive Brokers – Traders' Insight | https://www.interactivebrokers.com/campus/traders-insight/ | Broker research | US | Free | — | Daily market commentary |
| 690 | PIMCO Insights | https://www.pimco.com/us/en/insights | Asset manager research | US | Free | — | Bond/rates outlook |
| 691 | Bridgewater – Research & Insights | https://www.bridgewater.com/research-and-insights | Asset manager research | US | Free | — | Macro regime research |
| 692 | Oaktree – Howard Marks Memos | https://www.oaktreecapital.com/insights/memos | Asset manager research | US | Free | — | Market-cycle memos |
| 693 | AQR Insights | https://www.aqr.com/Insights | Asset manager research | US | Free | — | Factor and valuation research |
| 694 | GMO | https://www.gmo.com | Asset manager research | US | Free+Login | — | 7-year asset-class forecasts, bubble warnings |
| 695 | Visual Capitalist | https://www.visualcapitalist.com | Data visualisation | Canada | Free | — | Charts on markets and economy |
| 696 | CoinGecko | https://www.coingecko.com | Crypto data | Singapore/Global | Free | — | Crypto prices (risk-appetite proxy) |

### 4. Blogs, forums, newsletters, video, podcasts and social

| # | Name | URL | Category | Region | Access | RSS feed URL | Best for |
|---|---|---|---|---|---|---|---|
| 697 | r/stocks | https://www.reddit.com/r/stocks/ | Forum | Global | Free | https://www.reddit.com/r/stocks/.rss | Retail discussion on large caps |
| 698 | r/investing | https://www.reddit.com/r/investing/ | Forum | Global | Free | https://www.reddit.com/r/investing/.rss | Long-term investor discussion |
| 699 | r/wallstreetbets | https://www.reddit.com/r/wallstreetbets/ | Forum | Global | Free | https://www.reddit.com/r/wallstreetbets/.rss | Retail speculative sentiment/meme flows (very noisy) |
| 700 | r/StockMarket | https://www.reddit.com/r/StockMarket/ | Forum | Global | Free | https://www.reddit.com/r/StockMarket/.rss | Daily market news threads |
| 701 | r/teslainvestorsclub | https://www.reddit.com/r/teslainvestorsclub/ | Forum | Global | Free | https://www.reddit.com/r/teslainvestorsclub/.rss | TSLA bull-side retail discussion |
| 702 | StockTwits | https://stocktwits.com | Social | US | Free | — | Real-time ticker sentiment ($NVDA, $TSLA) |
| 703 | Seeking Alpha – Analysis (contributors) | https://seekingalpha.com/latest-articles | Contributor platform | US | Free+Paywall | — | Bull/bear theses from independent contributors |
| 704 | Hacker News | https://news.ycombinator.com | Forum | US | Free | https://news.ycombinator.com/rss | Tech-industry reactions (AI, Apple, Microsoft) |
| 705 | Kyla's Newsletter (Kyla Scanlon) | https://kyla.substack.com | Substack | US | Free+Paywall | https://kyla.substack.com/feed | Accessible macro and markets narrative |
| 706 | Doomberg | https://newsletter.doomberg.com | Substack | US | Free+Paywall | https://newsletter.doomberg.com/feed | Energy, commodities, geopolitics |
| 707 | Net Interest (Marc Rubinstein) | https://www.netinterest.co | Substack | UK | Free+Paywall | https://www.netinterest.co/feed | Banks and financial sector |
| 708 | Abnormal Returns | https://abnormalreturns.com | Blog (link curation) | US | Free | https://abnormalreturns.com/feed/ | Daily curated finance reading |
| 709 | CalculatedRisk Newsletter (Bill McBride) | https://calculatedrisk.substack.com | Substack | US | Free+Paywall | https://calculatedrisk.substack.com/feed | US housing and economic data |
| 710 | The Big Picture (Barry Ritholtz) | https://ritholtz.com | Blog | US | Free | https://ritholtz.com/feed/ | Markets commentary, reading lists |
| 711 | Musings on Markets (Aswath Damodaran) | https://aswathdamodaran.blogspot.com | Blog | US | Free | https://aswathdamodaran.blogspot.com/feeds/posts/default | Valuation of mega-caps (NVDA, TSLA), equity risk premium |
| 712 | Wolf Street | https://wolfstreet.com | Blog | US | Free | https://wolfstreet.com/feed/ | Fed balance sheet, housing, consumer credit (bearish lean) |
| 713 | Zero Hedge | https://www.zerohedge.com | Blog | US | Free+Paywall | https://feeds.feedburner.com/zerohedge/feed | Fast macro headlines — SENSATIONALIST/bearish; verify everything |
| 714 | A Wealth of Common Sense (Ben Carlson) | https://awealthofcommonsense.com | Blog | US | Free | https://awealthofcommonsense.com/feed/ | Market history and perspective |
| 715 | The Irrelevant Investor (Michael Batnick) | https://theirrelevantinvestor.com | Blog | US | Free | — | Market commentary and charts |
| 716 | Apricitas Economics | https://www.apricitas.io | Substack | US | Free+Paywall | — | Data-driven US macro, trade and chips |
| 717 | Noahpinion (Noah Smith) | https://www.noahpinion.blog | Substack | US | Free+Paywall | — | Macro, industrial policy, China |
| 718 | The Overshoot (Matthew Klein) | https://theovershoot.co | Newsletter | US | Free+Paywall | — | Global macro and trade imbalances |
| 719 | Bloomberg Television (YouTube) | https://www.youtube.com/@markets | Video | Global | Free | — | Live market TV and interviews |
| 720 | CNBC (YouTube) | https://www.youtube.com/@CNBC | Video | US | Free | — | Business explainers and documentaries |
| 721 | CNBC Television (YouTube) | https://www.youtube.com/@CNBCtelevision | Video | US | Free | — | Clips of live CNBC segments |
| 722 | Yahoo Finance (YouTube) | https://www.youtube.com/@YahooFinance | Video | US | Free | — | Live market shows and interviews |
| 723 | Financial Times (YouTube) | https://www.youtube.com/@FinancialTimes | Video | UK | Free | — | FT explainers and analysis |
| 724 | Patrick Boyle On Finance (YouTube) | https://www.youtube.com/@pboyle | Video | US/UK | Free | — | Sceptical, well-researched market commentary |
| 725 | Ben Felix – Common Sense Investing (YouTube) | https://www.youtube.com/@benfelixcsi | Video | Canada | Free | https://www.youtube.com/feeds/videos.xml?channel_id=UCDXTQ8nWmx_EhZ2v-kp7QxA | Evidence-based investing (long-term perspective) |
| 726 | Odd Lots (Bloomberg podcast) | https://www.bloomberg.com/originals/series/odd-lots | Podcast | US | Free | — | Deep dives on markets plumbing, commodities, Fed |
| 727 | Animal Spirits Podcast | https://podcasts.apple.com/us/podcast/animal-spirits-podcast/id1310192007 | Podcast | US | Free | — | Weekly markets and investing chat |
| 728 | Planet Money (NPR) | https://www.npr.org/podcasts/510289/planet-money | Podcast | US | Free | — | Accessible economics explainers |
| 729 | Acquired | https://www.acquired.fm | Podcast | US | Free | — | Company histories (NVIDIA, Microsoft, Amazon episodes) |
| 730 | All-In Podcast | https://allin.com | Podcast | US | Free | — | Silicon Valley investor views on tech, AI, policy |
| 731 | Walter Bloomberg (X) – NOT affiliated with Bloomberg | https://x.com/DeItaone | X account | US | Free | — | Fastest terminal-style headlines; has posted false headlines (Apr 2025) |
| 732 | Nick Timiraos (WSJ, X) | https://x.com/NickTimiraos | X account | US | Free | — | "Fed whisperer" — Fed policy signals |
| 733 | Liz Ann Sonders (Schwab, X) | https://x.com/LizAnnSonders | X account | US | Free | — | Macro data charts |
| 734 | Charlie Bilello (X) | https://x.com/charliebilello | X account | US | Free | — | Market and macro data charts |
| 735 | The Kobeissi Letter (X) | https://x.com/KobeissiLetter | X account | US | Free | — | Macro/market threads (dramatic tone; verify) |
| 736 | Unusual Whales (X) | https://x.com/unusual_whales | X account | US | Free | — | Options flow and headline alerts (often sensational) |
| 737 | First Squawk (X) | https://x.com/FirstSquawk | X account | Global | Free | — | Real-time market headlines |
| 738 | Javier Blas (Bloomberg Opinion, X) | https://x.com/JavierBlas | X account | Global | Free | — | Oil and commodities insight |
| 739 | Jim Bianco (X) | https://x.com/biancoresearch | X account | US | Free | — | Rates and Fed commentary |
| 740 | Mohamed El-Erian (X) | https://x.com/elerianm | X account | US/UK | Free | — | Global macro and central banks |
| 741 | Holger Zschaepitz (X) | https://x.com/Schuldensuehner | X account | Germany | Free | — | Global markets charts and headlines |
| 742 | Elon Musk (X) | https://x.com/elonmusk | X account | US | Free | — | Direct TSLA-moving statements |
| 743 | Federal Reserve (X) | https://x.com/federalreserve | X account | US | Free | — | Official Fed announcements |
| 744 | Donald Trump (Truth Social) | https://truthsocial.com/@realDonaldTrump | Social account | US | Free | — | Tariff/trade/Fed posts that move global markets instantly |

