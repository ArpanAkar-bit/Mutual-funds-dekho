/**
 * Verified source-of-truth business metadata, feature inventory,
 * educational articles, and compliance documentation for Mutual Funds Dekho.
 * Operated by The Stotram Moneymart (AMFI-Registered Distributor, ARN-347083).
 */

export const BRAND = {
  name: 'Mutual Funds Dekho',
  tagline: 'Understand. Plan. Invest. Grow.',
  entity: 'The Stotram Moneymart',
  arn: 'ARN-347083',
  mfValidity: '02-Dec-2025 to 01-Dec-2028',
  sifValidity: '04-Dec-2025 to 03-Dec-2028',
  activeSince: '2016',
  status: 'AMFI-Registered Mutual Fund & SIF Distributor',
  phone: '+91 9887987749',
  phoneHref: 'tel:+919887987749',
  whatsappName: 'The Stotram Wealth',
  whatsappNumber: '+91 93584 37749',
  whatsappDigits: '919358437749',
  email: 'thestotrammoneymart@gmail.com',
  emailHref: 'mailto:thestotrammoneymart@gmail.com',
  address: 'D-36, Saket Colony, Adarsh Nagar, Jaipur - 302004, Rajasthan, India',
  platforms: ['NSE NMF II', 'BSE STAR MF', 'MFU', 'CAMS', 'KFintech'],
};

export const IMAGES = {
  hero: '/src/assets/images/hero_wealth_architecture_1798439274343.jpg',
  heroBanner: '/src/assets/images/hero_indian_wealth_calm_1798529980726.jpg',
  loungeBanner: '/src/assets/images/banner_wealth_lounge_editorial_1798529979567.jpg',
  planning: '/src/assets/images/planning_family_future_1798439275403.jpg',
  compounding: '/src/assets/images/insight_sip_compounding_1798439275754.jpg',
  research: '/src/assets/images/insight_market_research_1798439275627.jpg',
  office: '/src/assets/images/about_jaipur_office_1798439273401.jpg',
};

export interface ServiceItem {
  id: string;
  slug: string;
  number: string;
  title: string;
  shortDesc: string;
  description: string;
  whoItSuits: string;
  keyHighlights: string[];
  category: 'Core Mutual Funds' | 'Specialized & Alternative' | 'Protection & Retirement' | 'Liquidity & Planning';
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'mutual-funds',
    slug: 'mutual-funds',
    number: '01',
    title: 'Mutual Funds',
    shortDesc: 'Equity, debt, hybrid, ELSS, and index schemes mapped to your risk profile.',
    description:
      'Access curated regular-plan mutual fund schemes across leading Indian AMCs through NSE NMF II, BSE STAR MF, and MFU with disciplined portfolio review and rebalancing.',
    whoItSuits: 'First-time and experienced investors building diversified long-term wealth.',
    keyHighlights: ['Equity, Debt, Hybrid, ELSS & Index options', 'Risk-profile aligned scheme screening', 'Ongoing portfolio tracking & review'],
    category: 'Core Mutual Funds',
  },
  {
    id: 'sip',
    slug: 'sip',
    number: '02',
    title: 'SIP',
    shortDesc: 'Systematic Investment Plans for disciplined rupee-cost averaging.',
    description:
      'Invest fixed amounts monthly or step up contributions annually as income grows. SIP reduces market-timing stress while harnessing long-term compounding.',
    whoItSuits: 'Salaried professionals and families building wealth steadily over 5–20+ years.',
    keyHighlights: ['Automated monthly investing & Top-up SIP', 'Rupee-cost averaging across market cycles', 'Flexible pause, stop, or modify options'],
    category: 'Core Mutual Funds',
  },
  {
    id: 'swp',
    slug: 'swp',
    number: '03',
    title: 'SWP',
    shortDesc: 'Systematic Withdrawal Plans for predictable post-retirement cash flow.',
    description:
      'Convert an accumulated corpus into structured monthly or quarterly payouts while the remaining balance continues working inside your chosen mutual fund scheme.',
    whoItSuits: 'Retirees or investors seeking periodic cash flow with capital longevity.',
    keyHighlights: ['Custom withdrawal amount & frequency', 'Optional annual inflation step-up', 'Transparent sustainability projections'],
    category: 'Core Mutual Funds',
  },
  {
    id: 'stp',
    slug: 'stp',
    number: '04',
    title: 'STP',
    shortDesc: 'Systematic Transfer Plans to deploy lump sums calmly into equity.',
    description:
      'Park idle capital in liquid or low-duration debt schemes and transfer fixed amounts or profits periodically into equity funds to cushion entry-point volatility.',
    whoItSuits: 'Investors holding windfalls, bonuses, or asset-sale proceeds.',
    keyHighlights: ['Fixed transfer or profit-transfer modes', 'Mitigates single-day market-timing risk', 'Smooth reallocation between asset classes'],
    category: 'Core Mutual Funds',
  },
  {
    id: 'lump-sum',
    slug: 'lump-sum',
    number: '05',
    title: 'Lump Sum Investments',
    shortDesc: 'One-time deployment across debt, hybrid, arbitrage, or equity funds.',
    description:
      'Structured evaluation of valuation context, time horizon, and liquidity needs before deploying substantial single-tranche investments across mutual fund categories.',
    whoItSuits: 'Investors with long horizons or dedicated short-term parking needs.',
    keyHighlights: ['Category selection based on horizon', 'Staggered vs immediate deployment review', 'Tax-aware exit planning'],
    category: 'Core Mutual Funds',
  },
  {
    id: 'pms-aif',
    slug: 'pms-aif',
    number: '06',
    title: 'PMS / AIF',
    shortDesc: 'Portfolio Management Services and Alternative Investment Funds.',
    description:
      'Facilitating access to SEBI-regulated PMS strategies, Category I/II/III AIFs, and Specialized Investment Funds (SIF) for eligible affluent investors seeking differentiated mandates.',
    whoItSuits: 'High-net-worth investors meeting statutory minimum ticket sizes.',
    keyHighlights: ['Concentrated & thematic PMS mandates', 'Private credit, long-short & VC AIFs', 'SIF distribution under valid AMFI registration'],
    category: 'Specialized & Alternative',
  },
  {
    id: 'insurance',
    slug: 'life-and-health-insurance',
    number: '07',
    title: 'Life & Health Insurance',
    shortDesc: 'Protection-first term life and comprehensive family health cover.',
    description:
      'Safeguard your financial plan before compounding wealth. We help families assess adequate term insurance and hospitalisation coverage aligned to real household liabilities.',
    whoItSuits: 'Breadwinners and families protecting income, loans, and medical reserves.',
    keyHighlights: ['Pure term life need calculation', 'Individual & family floater health review', 'No forced bundling with investment products'],
    category: 'Protection & Retirement',
  },
  {
    id: 'nps',
    slug: 'national-pension-scheme',
    number: '08',
    title: 'National Pension Scheme',
    shortDesc: 'Government-backed, low-cost retirement accumulation framework.',
    description:
      'Guidance on Tier-I and Tier-II NPS accounts, equity/corporate-debt/gilt asset allocation choices (Active vs Auto), and applicable tax deduction provisions under Indian tax law.',
    whoItSuits: 'Long-term retirement savers seeking disciplined pension building.',
    keyHighlights: ['Structured retirement lock-in discipline', 'Active & Auto lifecycle asset allocation', 'Tax-efficient retirement corpus building'],
    category: 'Protection & Retirement',
  },
  {
    id: 'sgb',
    slug: 'sovereign-gold-bonds',
    number: '09',
    title: 'Sovereign Gold Bonds',
    shortDesc: 'Paper gold exposure tracking market prices with zero storage hassle.',
    description:
      'Understand primary-issuance availability, secondary-market SGB evaluation, taxation norms, and portfolio role of gold as an inflation and currency-risk hedge.',
    whoItSuits: 'Investors allocating 5–10% of portfolios toward gold without jewellery costs.',
    keyHighlights: ['No physical storage or purity concerns', 'Portfolio diversification vs equities', 'Tax & maturity-period guidance'],
    category: 'Specialized & Alternative',
  },
  {
    id: 'las',
    slug: 'loans-against-securities',
    number: '10',
    title: 'Loans Against Securities',
    shortDesc: 'Short-term liquidity without breaking long-term compounding.',
    description:
      'Explore pledge-based overdraft or term credit lines secured against eligible mutual fund units or approved securities when urgent liquidity arises.',
    whoItSuits: 'Investors needing temporary funds while keeping core investments intact.',
    keyHighlights: ['Avoids premature exit & tax triggers', 'Flexible draw-down overdraft structures', 'Clear LTV & margin-call risk explanation'],
    category: 'Liquidity & Planning',
  },
  {
    id: 'financial-planning',
    slug: 'financial-planning',
    number: '11',
    title: 'Financial Planning',
    shortDesc: 'Need-based, goal-mapped roadmap aligned with life milestones.',
    description:
      'Holistic incidental planning across emergency reserves, insurance adequacy, tax efficiency, children’s education, dream house, marriage planning, and retirement readiness.',
    whoItSuits: 'Individuals and families seeking calm, structured clarity over their finances.',
    keyHighlights: ['Milestone-by-milestone corpus mapping', 'Inflation-adjusted SIP blueprints', 'Periodic behavioral & goal reviews'],
    category: 'Liquidity & Planning',
  },
];

export interface ResearchFeature {
  id: string;
  slug: string;
  title: string;
  description: string;
  methodology: string;
}

export const RESEARCH_FEATURES: ResearchFeature[] = [
  {
    id: 'top-consistent',
    slug: 'top-consistent-performers',
    title: 'Top Consistent Mutual Fund Performers',
    description:
      'Evaluate schemes based on multi-period consistency across 1Y, 3Y, 5Y, and rolling windows rather than chasing single-year winners.',
    methodology:
      'Computed from verified historical NAV series fetched via the public AMFI NAV feed (api.mfapi.in). Consistency favors lower annualized volatility paired with steady positive rolling intervals.',
  },
  {
    id: 'top-performing',
    slug: 'top-performing-funds',
    title: 'Top Performing Mutual Funds',
    description:
      'Screen mutual fund schemes across categories by trailing 1-Year, 3-Year, 5-Year, and 10-Year compounded annual growth rate (CAGR).',
    methodology:
      'Point-to-point CAGR is derived directly from exact start and end NAV dates retrieved from AMFI public records. Past performance does not guarantee future returns.',
  },
  {
    id: 'comparison',
    slug: 'comparison',
    title: 'Mutual Fund Performance Comparison',
    description:
      'Compare up to five mutual fund schemes side by side on trailing returns, rolling consistency, volatility, Sharpe ratio, and maximum drawdown.',
    methodology:
      'All metrics normalize schemes on a common time base (indexed to 100) using overlapping NAV histories. Risk-free rate assumption for Sharpe Ratio is explicitly stated as 6.5% p.a.',
  },
  {
    id: 'top-sip',
    slug: 'top-performing-sip',
    title: 'Top Performing SIP',
    description:
      'Simulate real ₹10,000/month historical SIPs across schemes using actual NAV purchase dates to compute realistic XIRR wealth outcomes.',
    methodology:
      'Units are allotted on the first available NAV on or after the 1st of each calendar month. XIRR is calculated using exact cash-flow timestamps via Newton-Raphson solver.',
  },
  {
    id: 'top-swp',
    slug: 'top-swp-funds',
    title: 'Top SWP Funds',
    description:
      'Analyze how different schemes handle systematic monthly withdrawals while tracking drawdown resilience and remaining corpus.',
    methodology:
      'Back-tests an illustrative ₹10,00,000 initial corpus with ₹6,000/month withdrawal over the last 3 years using historical NAV redemption prices.',
  },
  {
    id: 'rolling-returns',
    slug: 'rolling-returns',
    title: 'Rolling Returns vs Category, Sensex and Gold',
    description:
      'Inspect 1-Year and 3-Year rolling return distributions across market cycles to eliminate start-date and end-date bias.',
    methodology:
      'Rolling CAGR is sampled at every monthly interval over the available NAV history. Benchmark overlays require an authorised Sensex/Gold index feed or user-selected fund proxy.',
  },
];

export interface CuratedSchemeMeta {
  schemeCode: number;
  name: string;
  amc: string;
  category: 'Large Cap' | 'Flexi Cap' | 'Mid Cap' | 'Small Cap' | 'Hybrid' | 'Debt / Liquid' | 'Index' | 'ELSS';
  investmentType: 'Equity' | 'Hybrid' | 'Debt';
  riskLevel: 'Very High' | 'High' | 'Moderately High' | 'Moderate' | 'Low to Moderate';
  benchmark: string;
}

/**
 * Real AMFI scheme codes (public registry identifiers) for Regular Plan lookup via api.mfapi.in.
 * Zero hardcoded NAVs or return figures — all performance figures are computed live from AMFI NAV history.
 */
export const CURATED_SCHEMES: CuratedSchemeMeta[] = [
  {
    schemeCode: 103174,
    name: 'Aditya Birla Sun Life Large Cap Fund - Regular Plan - Growth',
    amc: 'Aditya Birla Sun Life Mutual Fund',
    category: 'Large Cap',
    investmentType: 'Equity',
    riskLevel: 'Very High',
    benchmark: 'NIFTY 100 TRI',
  },
  {
    schemeCode: 122640,
    name: 'Parag Parikh Flexi Cap Fund - Regular Plan - Growth',
    amc: 'PPFAS Mutual Fund',
    category: 'Flexi Cap',
    investmentType: 'Equity',
    riskLevel: 'Very High',
    benchmark: 'NIFTY 500 TRI',
  },
  {
    schemeCode: 112323,
    name: 'Axis ELSS- Tax Saver Fund - Regular Plan - Growth Option',
    amc: 'Axis Mutual Fund',
    category: 'ELSS',
    investmentType: 'Equity',
    riskLevel: 'Very High',
    benchmark: 'NIFTY 500 TRI',
  },
  {
    schemeCode: 105758,
    name: 'HDFC Mid Cap Fund - Regular Plan - Growth Option',
    amc: 'HDFC Mutual Fund',
    category: 'Mid Cap',
    investmentType: 'Equity',
    riskLevel: 'Very High',
    benchmark: 'NIFTY Midcap 150 TRI',
  },
  {
    schemeCode: 100822,
    name: 'UTI Nifty 50 Index Fund - Regular Plan - Growth',
    amc: 'UTI Mutual Fund',
    category: 'Index',
    investmentType: 'Equity',
    riskLevel: 'Very High',
    benchmark: 'NIFTY 50 TRI',
  },
  {
    schemeCode: 125494,
    name: 'SBI Small Cap Fund - Regular Plan - Growth',
    amc: 'SBI Mutual Fund',
    category: 'Small Cap',
    investmentType: 'Equity',
    riskLevel: 'Very High',
    benchmark: 'BSE 250 SmallCap TRI',
  },
  {
    schemeCode: 100119,
    name: 'HDFC Balanced Advantage Fund - Regular Plan - Growth Option',
    amc: 'HDFC Mutual Fund',
    category: 'Hybrid',
    investmentType: 'Hybrid',
    riskLevel: 'Very High',
    benchmark: 'NIFTY 50 Hybrid Composite Debt 50:50',
  },
  {
    schemeCode: 108466,
    name: 'ICICI Prudential Large Cap Fund (erstwhile Bluechip Fund) - Regular Plan - Growth',
    amc: 'ICICI Prudential Mutual Fund',
    category: 'Large Cap',
    investmentType: 'Equity',
    riskLevel: 'Very High',
    benchmark: 'NIFTY 100 TRI',
  },
  {
    schemeCode: 105280,
    name: 'SBI Liquid Fund - Regular Plan - Growth',
    amc: 'SBI Mutual Fund',
    category: 'Debt / Liquid',
    investmentType: 'Debt',
    riskLevel: 'Low to Moderate',
    benchmark: 'NIFTY Liquid Index B-I',
  },
  {
    schemeCode: 113177,
    name: 'Nippon India Small Cap Fund - Regular Plan - Growth Option',
    amc: 'Nippon India Mutual Fund',
    category: 'Small Cap',
    investmentType: 'Equity',
    riskLevel: 'Very High',
    benchmark: 'NIFTY Smallcap 250 TRI',
  },
];

export type CalculatorId =
  | 'sip-return'
  | 'top-up-sip'
  | 'target-amount-sip'
  | 'target-sip-corpus'
  | 'target-lump-sum-sip'
  | 'target-lump-sum'
  | 'lump-sum'
  | 'loan'
  | 'crorepati'
  | 'swp-return'
  | 'swp-annual-increase'
  | 'stp-return'
  | 'stp-profit-transfer';

export interface CalculatorMeta {
  id: CalculatorId;
  slug: string;
  name: string;
  group: 'SIP & Wealth' | 'Target Planning' | 'Lump Sum & Loan' | 'SWP & STP';
  summary: string;
}

export const CALCULATORS: CalculatorMeta[] = [
  { id: 'sip-return', slug: 'sip-return-calculator', name: 'SIP Return Calculator', group: 'SIP & Wealth', summary: 'Estimate future value of monthly Systematic Investment Plans.' },
  { id: 'top-up-sip', slug: 'top-up-sip-calculator', name: 'Top-up SIP Calculator', group: 'SIP & Wealth', summary: 'See the compounding impact of increasing SIP annually.' },
  { id: 'crorepati', slug: 'become-a-crorepati-calculator', name: 'Become a Crorepati Calculator', group: 'SIP & Wealth', summary: 'Plan monthly savings needed to reach ₹1 Crore or more.' },
  { id: 'target-amount-sip', slug: 'target-amount-sip-calculator', name: 'Target Amount SIP Calculator', group: 'Target Planning', summary: 'Calculate the monthly SIP needed for a specific goal corpus.' },
  { id: 'target-sip-corpus', slug: 'target-sip-with-existing-corpus', name: 'Target SIP with Existing Corpus', group: 'Target Planning', summary: 'Factor in your current savings when estimating monthly SIP.' },
  { id: 'target-lump-sum-sip', slug: 'target-lump-sum-with-existing-sip', name: 'Target Lump Sum with Existing SIP', group: 'Target Planning', summary: 'Find the one-time top-up needed alongside an active SIP.' },
  { id: 'target-lump-sum', slug: 'target-lump-sum-calculator', name: 'Target Lump Sum Calculator', group: 'Target Planning', summary: 'Calculate the lump sum required today for a future target.' },
  { id: 'lump-sum', slug: 'lump-sum-calculator', name: 'Lump Sum Calculator', group: 'Lump Sum & Loan', summary: 'Project compounded growth of a one-time investment.' },
  { id: 'loan', slug: 'loan-calculator', name: 'Loan Calculator', group: 'Lump Sum & Loan', summary: 'Compute monthly EMI, total interest payable, and payoff curve.' },
  { id: 'swp-return', slug: 'swp-return-calculator', name: 'SWP Return Calculator', group: 'SWP & STP', summary: 'Simulate fixed monthly withdrawals and remaining corpus.' },
  { id: 'swp-annual-increase', slug: 'swp-with-annual-increase', name: 'SWP with Annual Increase', group: 'SWP & STP', summary: 'Model inflation-indexed withdrawals across retirement.' },
  { id: 'stp-return', slug: 'stp-return-calculator', name: 'STP Return Calculator', group: 'SWP & STP', summary: 'Project systematic capital transfer from debt to equity.' },
  { id: 'stp-profit-transfer', slug: 'stp-profit-transfer-calculator', name: 'STP Calculator Profit Transfer', group: 'SWP & STP', summary: 'Transfer only accrued source-fund profits periodically.' },
];

export interface BlogArticle {
  slug: string;
  title: string;
  category: 'Beginner Guides' | 'Mutual Fund Education' | 'Investment Terminology' | 'Financial Planning' | 'Market Education';
  readTime: string;
  publishedDate: string;
  excerpt: string;
  image: string;
  content: string[];
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: 'understanding-sip-rupee-cost-averaging',
    title: 'Understanding SIP & Rupee-Cost Averaging Across Market Cycles',
    category: 'Beginner Guides',
    readTime: '5 min read',
    publishedDate: 'March 2026',
    excerpt: 'Why automating fixed monthly investments builds discipline and removes the stress of timing daily market swings.',
    image: IMAGES.compounding,
    content: [
      'A Systematic Investment Plan (SIP) allows an investor to contribute a fixed sum into a mutual fund scheme at regular intervals — typically monthly. Rather than waiting to guess the exact market bottom, you purchase more units when prices are lower and fewer units when prices are higher.',
      'Over multi-year horizons, this mechanism — known as rupee-cost averaging — lowers your average cost per unit relative to emotional, sporadic lump-sum buying during market euphoria. Combined with annual Top-up SIP increments that mirror salary growth, compounding begins carrying the majority of corpus creation after years 7 to 10.',
      'Important note: SIP does not assure a profit or protect against loss in declining markets. Choosing the right fund category for your time horizon and staying invested through downturns remains critical.',
    ],
  },
  {
    slug: 'rolling-returns-vs-point-to-point-returns',
    title: 'Why Rolling Returns Reveal More Than Trailing Point-to-Point Figures',
    category: 'Mutual Fund Education',
    readTime: '6 min read',
    publishedDate: 'February 2026',
    excerpt: 'Trailing 1-year and 3-year snapshots depend heavily on one ending date. Rolling returns test consistency across every cycle.',
    image: IMAGES.research,
    content: [
      'Point-to-point trailing returns compare a single start date to today. If today happens to sit right after a sharp rally or a sudden correction, the resulting annualized figure can look artificially flattering or unfairly harsh.',
      'Rolling returns solve this recency bias by measuring overlapping windows — for example, every possible 3-year holding period rolled forward one month at a time. You can inspect the minimum, median, average, and maximum outcomes an investor actually experienced.',
      'Evaluating rolling return consistency alongside maximum drawdown and standard deviation helps investors understand whether a fund suited their temperament during stressful quarters.',
    ],
  },
  {
    slug: 'swp-vs-stp-choosing-the-right-strategy',
    title: 'SWP vs STP: Matching Systematic Cash Flows to Your Life Stage',
    category: 'Investment Terminology',
    readTime: '4 min read',
    publishedDate: 'January 2026',
    excerpt: 'Clear breakdown of when to transfer money between funds (STP) versus when to draw regular retirement income (SWP).',
    image: IMAGES.planning,
    content: [
      'Both STP (Systematic Transfer Plan) and SWP (Systematic Withdrawal Plan) use automation to calm behavioral mistakes, yet they serve opposite stages of an investor’s journey.',
      'Use STP when deploying a large lump sum — parking capital initially in a liquid or low-duration debt scheme and systematically moving fixed amounts (or only accrued profits) into an equity fund over 6–24 months. Use SWP during retirement or sabbatical phases to withdraw predictable monthly cash flow directly to your bank account while leaving remaining units invested.',
      'Both STP transfers and SWP redemptions are treated as redemptions for Indian capital gains taxation, so reviewing holding periods and applicable tax slabs beforehand is essential.',
    ],
  },
  {
    slug: 'how-inflation-erodes-goal-planning',
    title: 'How Inflation Quietly Reshapes Retirement & Education Targets',
    category: 'Financial Planning',
    readTime: '5 min read',
    publishedDate: 'December 2025',
    excerpt: 'A ₹50 lakh education goal today requires a dramatically larger nominal corpus 15 years out. Here is how to adjust.',
    image: IMAGES.office,
    content: [
      'Planning long-term goals using today’s price tags is one of the most frequent personal-finance miscalculations. At 6% annual inflation, household expenses double roughly every 12 years; higher-education costs often compound even faster.',
      'When calculating your required monthly SIP for retirement, children’s education, or a dream home, always distinguish between nominal corpus (future rupee figure) and real purchasing power (today’s rupee equivalent).',
      'Mutual Funds Dekho’s Goal Planner and Target Calculators integrate adjustable inflation assumptions so you can test conservative and stressed scenarios before committing to a monthly savings plan.',
    ],
  },
  {
    slug: 'explaining-xirr-and-expense-ratio',
    title: 'XIRR, CAGR & Expense Ratio: Three Metrics Every Investor Should Know',
    category: 'Investment Terminology',
    readTime: '5 min read',
    publishedDate: 'November 2025',
    excerpt: 'A plain-language reference on measuring returns for irregular SIP cash flows and understanding ongoing fund expenses.',
    image: IMAGES.compounding,
    content: [
      'CAGR (Compound Annual Growth Rate) measures annualized growth between a single lump-sum deposit and its current value. When you invest multiple times — through SIPs, top-ups, or partial withdrawals — CAGR breaks down. XIRR (Extended Internal Rate of Return) solves this by weighting each exact cash-flow date.',
      'The Total Expense Ratio (TER) represents the annual fee deducted daily from a mutual fund’s NAV to cover management, administration, and distribution expenses. All NAVs and historical returns published by AMFI are already net of the scheme’s expense ratio.',
      'Comparing schemes on net-of-fee consistency, risk-adjusted returns, and asset-allocation fit gives a balanced picture without fixating on a single number in isolation.',
    ],
  },
  {
    slug: 'understanding-amfi-distributor-vs-sebi-ria',
    title: 'AMFI-Registered Distributor vs SEBI-Registered Investment Adviser',
    category: 'Market Education',
    readTime: '4 min read',
    publishedDate: 'October 2025',
    excerpt: 'Transparency matters. Understand regulatory roles, commission structures, and what you should expect from your financial partner.',
    image: IMAGES.hero,
    content: [
      'Indian mutual fund investors deserve absolute clarity regarding the regulatory role of the professional assisting them. An AMFI-Registered Mutual Fund Distributor (MFD) facilitates scheme execution, regular-plan servicing, KYC support, and incidental suitability guidance — compensated via trail commissions disclosed transparently.',
      'A SEBI-Registered Investment Adviser (RIA) charges a direct fee to the client for fiduciary financial advice and generally recommends direct plans without distributor commissions.',
      'The Stotram Moneymart (operating Mutual Funds Dekho, ARN-347083) operates strictly as an AMFI-Registered Mutual Fund & SIF Distributor providing trail-only transparent execution and incidental guidance — never charging separate advisory fees.',
    ],
  },
];

export interface TestimonialItem {
  name: string;
  relationship: string;
  quote: string;
}

/**
 * Verified client references published on mutualfundsdekho.com.
 * Names only from verified website discovery — no fabricated ratings or metrics.
 */
export const VERIFIED_TESTIMONIALS: TestimonialItem[] = [
  {
    name: 'Kapil Singh',
    relationship: 'Verified Client — Long-term Portfolio Investor',
    quote:
      'Consistent communication, disciplined guidance during volatile phases, and clear support across every stage of my mutual fund journey.',
  },
  {
    name: 'Rahul Agarwal',
    relationship: 'Verified Client — 7+ Years Association',
    quote:
      'Working with Mr. Sushant Akar and the team brought genuine calm to our family’s financial decisions and significantly reduced market-related anxiety.',
  },
];

export interface ComplianceDoc {
  slug: string;
  title: string;
  summary: string;
  sections: Array<{ heading: string; body: string }>;
}

export const COMPLIANCE_DOCS: ComplianceDoc[] = [
  {
    slug: 'commission-disclosure',
    title: 'Commission Disclosure Policy',
    summary: 'Trail-only commission transparency aligned with SEBI and AMFI guidelines.',
    sections: [
      {
        heading: 'Trail-Only Compensation Model',
        body: 'The Stotram Moneymart (ARN-347083), operating Mutual Funds Dekho, earns trail commissions from Asset Management Companies (AMCs) for Regular Plan mutual fund units held under our ARN code. We do not charge any separate advisory fee to investors.',
      },
      {
        heading: 'Investor Right to Request Details',
        body: 'In accordance with SEBI/AMFI transparency norms, investors may request scheme-specific trail commission rates prior to transacting by emailing thestotrammoneymart@gmail.com or calling +91 9887987749.',
      },
      {
        heading: 'Unbiased Suitability Principle',
        body: 'Scheme comparisons and incidental discussions are driven by investor risk profile, time horizon, and fund consistency — never by differential commission rates.',
      },
    ],
  },
  {
    slug: 'fund-selection-policy',
    title: 'Fund Selection Policy',
    summary: 'Our compliance-first, evidence-based framework for evaluating mutual fund schemes.',
    sections: [
      {
        heading: 'Quantitative Consistency',
        body: 'Schemes are reviewed across rolling return windows (1Y, 3Y, 5Y), downside capture, annualized volatility, and Sharpe ratio rather than chasing short-term trailing rankings.',
      },
      {
        heading: 'Qualitative Mandate Checks',
        body: 'We evaluate AMC governance, portfolio concentration, style drift, fund manager continuity, and liquidity profiles relative to category peers.',
      },
      {
        heading: 'Suitability Alignment',
        body: 'Any scheme discussion is mapped strictly to the investor’s declared time horizon, liquidity requirement, and risk tolerance. Final investment decisions rest with the investor.',
      },
    ],
  },
  {
    slug: 'investor-charter',
    title: 'Rights & Obligations (Investor Charter)',
    summary: 'Key investor rights, execution channels, and AMFI/SEBI obligations.',
    sections: [
      {
        heading: 'Execution Platforms',
        body: 'Transactions are facilitated strictly through recognized industry infrastructure including NSE NMF II, BSE STAR MF, MF Utilities (MFU), CAMS, and KFintech.',
      },
      {
        heading: 'Investor Rights',
        body: 'Investors have the right to receive timely Consolidated Account Statements (CAS), scheme information documents (SID/KIM), transparent commission disclosures, and prompt grievance handling.',
      },
      {
        heading: 'Investor Responsibilities',
        body: 'Maintain accurate KYC, nominee records, bank mandates, and contact details; review scheme documents carefully before investing.',
      },
    ],
  },
  {
    slug: 'grievance-redressal',
    title: 'Investor Grievance Redressal',
    summary: 'Structured escalation matrix and resolution timelines.',
    sections: [
      {
        heading: 'Level 1 — Direct Desk Resolution',
        body: 'Submit any service concern or transaction query to thestotrammoneymart@gmail.com or +91 9887987749. We aim to acknowledge and resolve grievances within 7 working days.',
      },
      {
        heading: 'Level 2 — AMC & RTA Escalation',
        body: 'If a matter pertains to unit allotment, redemption credit, or folio records, you may simultaneously raise it with the respective AMC Investor Relations desk or Registrar (CAMS / KFintech).',
      },
      {
        heading: 'Level 3 — Regulatory Portals',
        body: 'Unresolved disputes may be escalated via the SEBI SCORES portal (scores.sebi.gov.in) or the SMART Online Dispute Resolution (SMART ODR) platform (smartodr.in).',
      },
    ],
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    summary: 'Data protection practices compliant with the IT Act, 2000 and DPDP Act, 2023.',
    sections: [
      {
        heading: 'Data Collected & Consent',
        body: 'Information submitted via contact, callback, or appointment forms (such as name, email, phone number, and inquiry notes) is used exclusively to respond to your request and deliver requested investor servicing.',
      },
      {
        heading: 'Local Browser Storage Notice',
        body: 'In this web application prototype, personal goals, watchlist items, saved calculations, and manual portfolio holdings are stored locally inside your browser storage and are not transmitted to third-party servers.',
      },
      {
        heading: 'Your Rights Under DPDP Act, 2023',
        body: 'You may request access, correction, or deletion of personal contact records held by The Stotram Moneymart by writing to thestotrammoneymart@gmail.com.',
      },
    ],
  },
  {
    slug: 'terms-and-conditions',
    title: 'Terms & Conditions',
    summary: 'Scope of website usage, distribution services, and regulatory boundaries.',
    sections: [
      {
        heading: 'Role Clarification',
        body: 'Mutual Funds Dekho is the brand platform of The Stotram Moneymart, an AMFI-Registered Mutual Fund & SIF Distributor (ARN-347083). Nothing on this website constitutes fee-based investment advice as defined under SEBI (Investment Advisers) Regulations.',
      },
      {
        heading: 'Illustrative Tools',
        body: 'Financial calculators, goal planners, and AI educational explanations (DEKHO AI) are provided strictly for investor learning and illustrative mathematical projection.',
      },
      {
        heading: 'Accuracy & External Feeds',
        body: 'Mutual fund NAVs and derived return figures are retrieved from public AMFI sources (api.mfapi.in) where available. We do not guarantee uninterrupted third-party feed availability.',
      },
    ],
  },
  {
    slug: 'disclaimers',
    title: 'Regulatory Disclaimers',
    summary: 'Important risk disclosures for Mutual Funds, SIF, and financial planning tools.',
    sections: [
      {
        heading: 'Market Risk Disclosure',
        body: 'Mutual Fund and Specialized Investment Fund (SIF) investments are subject to market risks. Read all scheme related documents carefully before investing.',
      },
      {
        heading: 'Past Performance Notice',
        body: 'Past performance may or may not be sustained in the future and does not guarantee future returns. Trailing returns, rolling returns, SIP XIRR, and SWP back-tests are historical observations only.',
      },
      {
        heading: 'Registration Validity',
        body: 'Entity: The Stotram Moneymart · ARN-347083 · MF ARN Validity: 02-Dec-2025 to 01-Dec-2028 · SIF ARN Validity: 04-Dec-2025 to 03-Dec-2028. Operated strictly as an AMFI-Registered Distributor, not a SEBI-Registered Investment Adviser (RIA).',
      },
    ],
  },
];
