export type Category = 'crypto' | 'stocks' | 'forex' | 'commodities';

export type RawAsset = {
  id: string;
  sym: string;
  name: string;
  cat: Category;
  /** Last price in quote currency. */
  price: number;
  /** Percent change on the day. */
  chg: number;
  /** TradingView symbol for the embedded chart. */
  tv: string;
  /** Badge background. */
  bg: string;
  /** Badge label. */
  icon: string;
  /** Badge foreground. */
  fg: string;
};

export type NewsItem = {
  id: string;
  headline: string;
  source: string;
  time: string;
  cat: Category;
  syms: string[];
  snippet: string;
};

export const RAW: RawAsset[] = [
  { id: 'btc', sym: 'BTC', name: 'Bitcoin', cat: 'crypto', price: 67432.18, chg: 2.34, tv: 'BINANCE:BTCUSDT', bg: '#f7931a', icon: 'BTC', fg: '#fff' },
  { id: 'eth', sym: 'ETH', name: 'Ethereum', cat: 'crypto', price: 3521.44, chg: 1.12, tv: 'BINANCE:ETHUSDT', bg: '#627eea', icon: 'ETH', fg: '#fff' },
  { id: 'sol', sym: 'SOL', name: 'Solana', cat: 'crypto', price: 168.92, chg: 5.67, tv: 'BINANCE:SOLUSDT', bg: '#14f195', icon: 'SOL', fg: '#04130a' },
  { id: 'bnb', sym: 'BNB', name: 'BNB', cat: 'crypto', price: 605.1, chg: -0.84, tv: 'BINANCE:BNBUSDT', bg: '#f3ba2f', icon: 'BNB', fg: '#1a1500' },
  { id: 'xrp', sym: 'XRP', name: 'XRP', cat: 'crypto', price: 0.5234, chg: 3.21, tv: 'BINANCE:XRPUSDT', bg: '#23292f', icon: 'XRP', fg: '#fff' },
  { id: 'ada', sym: 'ADA', name: 'Cardano', cat: 'crypto', price: 0.4521, chg: -1.45, tv: 'BINANCE:ADAUSDT', bg: '#0033ad', icon: 'ADA', fg: '#fff' },
  { id: 'doge', sym: 'DOGE', name: 'Dogecoin', cat: 'crypto', price: 0.1567, chg: 8.92, tv: 'BINANCE:DOGEUSDT', bg: '#c2a633', icon: 'DOGE', fg: '#1a1500' },
  { id: 'avax', sym: 'AVAX', name: 'Avalanche', cat: 'crypto', price: 38.74, chg: -2.13, tv: 'BINANCE:AVAXUSDT', bg: '#e84142', icon: 'AVAX', fg: '#fff' },
  { id: 'aapl', sym: 'AAPL', name: 'Apple Inc.', cat: 'stocks', price: 212.45, chg: 0.87, tv: 'NASDAQ:AAPL', bg: '#1d1d1f', icon: 'AAPL', fg: '#fff' },
  { id: 'msft', sym: 'MSFT', name: 'Microsoft', cat: 'stocks', price: 441.2, chg: 1.34, tv: 'NASDAQ:MSFT', bg: '#2f6fb3', icon: 'MSFT', fg: '#fff' },
  { id: 'nvda', sym: 'NVDA', name: 'NVIDIA', cat: 'stocks', price: 128.67, chg: 3.45, tv: 'NASDAQ:NVDA', bg: '#76b900', icon: 'NVDA', fg: '#04130a' },
  { id: 'tsla', sym: 'TSLA', name: 'Tesla', cat: 'stocks', price: 248.91, chg: -2.78, tv: 'NASDAQ:TSLA', bg: '#e31937', icon: 'TSLA', fg: '#fff' },
  { id: 'amzn', sym: 'AMZN', name: 'Amazon', cat: 'stocks', price: 186.33, chg: 0.45, tv: 'NASDAQ:AMZN', bg: '#ff9900', icon: 'AMZN', fg: '#1a1500' },
  { id: 'googl', sym: 'GOOGL', name: 'Alphabet', cat: 'stocks', price: 178.22, chg: 1.05, tv: 'NASDAQ:GOOGL', bg: '#4285f4', icon: 'GOOGL', fg: '#fff' },
  { id: 'meta', sym: 'META', name: 'Meta Platforms', cat: 'stocks', price: 503.76, chg: -0.62, tv: 'NASDAQ:META', bg: '#0866ff', icon: 'META', fg: '#fff' },
  { id: 'amd', sym: 'AMD', name: 'AMD', cat: 'stocks', price: 162.4, chg: 2.1, tv: 'NASDAQ:AMD', bg: '#ed1c24', icon: 'AMD', fg: '#fff' },
  { id: 'eurusd', sym: 'EUR/USD', name: 'Euro · Dollar', cat: 'forex', price: 1.0842, chg: 0.12, tv: 'FX:EURUSD', bg: '#2563eb', icon: 'EUR', fg: '#fff' },
  { id: 'gbpusd', sym: 'GBP/USD', name: 'Pound · Dollar', cat: 'forex', price: 1.2734, chg: -0.08, tv: 'FX:GBPUSD', bg: '#4f46e5', icon: 'GBP', fg: '#fff' },
  { id: 'usdjpy', sym: 'USD/JPY', name: 'Dollar · Yen', cat: 'forex', price: 157.21, chg: 0.34, tv: 'FX:USDJPY', bg: '#0891b2', icon: 'JPY', fg: '#fff' },
  { id: 'usdchf', sym: 'USD/CHF', name: 'Dollar · Franc', cat: 'forex', price: 0.8956, chg: -0.05, tv: 'FX:USDCHF', bg: '#0d9488', icon: 'CHF', fg: '#fff' },
  { id: 'audusd', sym: 'AUD/USD', name: 'Aussie · Dollar', cat: 'forex', price: 0.6642, chg: 0.21, tv: 'FX:AUDUSD', bg: '#7c3aed', icon: 'AUD', fg: '#fff' },
  { id: 'usdcad', sym: 'USD/CAD', name: 'Dollar · Loonie', cat: 'forex', price: 1.3678, chg: 0.09, tv: 'FX:USDCAD', bg: '#db2777', icon: 'CAD', fg: '#fff' },
  { id: 'xauusd', sym: 'XAU', name: 'Gold', cat: 'commodities', price: 2334.5, chg: 0.56, tv: 'TVC:GOLD', bg: '#d4af37', icon: 'Au', fg: '#1a1500' },
  { id: 'xagusd', sym: 'XAG', name: 'Silver', cat: 'commodities', price: 29.84, chg: 1.23, tv: 'TVC:SILVER', bg: '#aab2bd', icon: 'Ag', fg: '#0a0a0a' },
  { id: 'wti', sym: 'WTI', name: 'Crude Oil', cat: 'commodities', price: 78.42, chg: -1.15, tv: 'TVC:USOIL', bg: '#2b2b2b', icon: 'Oil', fg: '#fff' },
  { id: 'brent', sym: 'BRENT', name: 'Brent Crude', cat: 'commodities', price: 82.67, chg: -0.94, tv: 'TVC:UKOIL', bg: '#3a3a3a', icon: 'Brt', fg: '#fff' },
  { id: 'natgas', sym: 'NG', name: 'Natural Gas', cat: 'commodities', price: 2.834, chg: 2.45, tv: 'TVC:NATURALGAS', bg: '#4aa3df', icon: 'NG', fg: '#fff' },
  { id: 'copper', sym: 'HG', name: 'Copper', cat: 'commodities', price: 4.512, chg: 0.78, tv: 'COMEX:HG1!', bg: '#b87333', icon: 'Cu', fg: '#fff' },
];

export const NEWS: NewsItem[] = [
  { id: 'n1', headline: 'Bitcoin reclaims $67K as spot ETF inflows accelerate', source: 'CoinDesk', time: '18m', cat: 'crypto', syms: ['btc'], snippet: 'Institutional demand drove the largest single-day inflow in three weeks, lifting BTC back above a closely watched resistance level.' },
  { id: 'n2', headline: 'Ethereum staking ratio hits record ahead of network upgrade', source: 'The Block', time: '42m', cat: 'crypto', syms: ['eth'], snippet: 'More than 28% of circulating ETH is now staked as validators position for the next protocol change.' },
  { id: 'n3', headline: 'Nvidia extends rally as data-center demand outpaces supply', source: 'Reuters', time: '1h', cat: 'stocks', syms: ['nvda'], snippet: 'Analysts raised price targets after channel checks pointed to sustained orders for AI accelerators into next year.' },
  { id: 'n4', headline: 'Apple unveils on-device AI features at developer conference', source: 'Bloomberg', time: '2h', cat: 'stocks', syms: ['aapl'], snippet: 'The company emphasized privacy-first, on-device processing across its core apps, sending shares modestly higher.' },
  { id: 'n5', headline: 'Tesla slips after delivery guidance disappoints', source: 'CNBC', time: '3h', cat: 'stocks', syms: ['tsla'], snippet: 'Management trimmed near-term delivery expectations citing factory retooling, overshadowing margin improvements.' },
  { id: 'n6', headline: 'Euro edges higher as ECB signals patience on rate cuts', source: 'Financial Times', time: '1h', cat: 'forex', syms: ['eurusd'], snippet: 'Policymakers reiterated a data-dependent stance, supporting the single currency against the dollar.' },
  { id: 'n7', headline: 'Gold holds near record as investors weigh the rate path', source: 'WSJ', time: '2h', cat: 'commodities', syms: ['xauusd'], snippet: 'Safe-haven demand and steady central-bank buying kept bullion firm despite a stronger dollar.' },
  { id: 'n8', headline: 'Oil dips on demand concerns despite OPEC+ supply cuts', source: 'Reuters', time: '4h', cat: 'commodities', syms: ['wti', 'brent'], snippet: 'Softer manufacturing data weighed on the demand outlook, offsetting an extension of voluntary cuts.' },
  { id: 'n9', headline: 'Solana network activity surges on memecoin frenzy', source: 'Decrypt', time: '5h', cat: 'crypto', syms: ['sol'], snippet: 'Daily transactions hit a multi-month high as low fees draw speculative trading volume.' },
  { id: 'n10', headline: 'Microsoft cloud growth tops estimates on AI demand', source: 'Bloomberg', time: '6h', cat: 'stocks', syms: ['msft'], snippet: 'Azure revenue accelerated as enterprises scaled generative-AI workloads, beating consensus.' },
  { id: 'n11', headline: 'Dogecoin jumps double digits amid social-media buzz', source: 'CoinDesk', time: '2h', cat: 'crypto', syms: ['doge'], snippet: 'A renewed wave of retail interest pushed the token sharply higher on heavy volume.' },
  { id: 'n12', headline: 'Pound steadies as UK inflation cools further', source: 'Financial Times', time: '7h', cat: 'forex', syms: ['gbpusd'], snippet: 'Sterling found support after price data reinforced expectations of a measured policy easing.' },
  { id: 'n13', headline: 'Yen weakens past key level, intervention talk grows', source: 'Reuters', time: '8h', cat: 'forex', syms: ['usdjpy'], snippet: 'Traders remained on alert for official action as the currency tested multi-decade lows.' },
  { id: 'n14', headline: 'Natural gas rebounds on hotter weather forecasts', source: 'CNBC', time: '5h', cat: 'commodities', syms: ['natgas'], snippet: 'Updated models pointed to above-normal temperatures, boosting near-term cooling demand.' },
  { id: 'n15', headline: 'AMD unveils next-gen AI accelerators to challenge rivals', source: 'The Verge', time: '9h', cat: 'stocks', syms: ['amd'], snippet: 'The new lineup targets data-center customers seeking alternatives, with availability later this year.' },
  { id: 'n16', headline: 'Silver outperforms gold on industrial demand hopes', source: 'WSJ', time: '10h', cat: 'commodities', syms: ['xagusd'], snippet: 'Expectations for solar and electronics demand lifted the metal faster than its safe-haven peer.' },
];

export const DESC: Record<string, string> = {
  btc: 'Bitcoin is the first and largest cryptocurrency by market capitalization — a decentralized, fixed-supply digital store of value secured by proof-of-work.',
  eth: 'Ethereum is a programmable blockchain powering smart contracts, decentralized finance, and the majority of on-chain applications and tokens.',
  sol: 'Solana is a high-throughput proof-of-stake blockchain known for low fees and fast finality, popular for trading and consumer apps.',
  aapl: 'Apple Inc. designs consumer electronics, software and services — including iPhone, Mac and iPad — alongside a fast-growing services segment.',
  msft: 'Microsoft is a global software and cloud company whose Azure platform, productivity suite and AI investments anchor its growth.',
  nvda: 'NVIDIA designs GPUs and accelerated-computing platforms that power AI training and inference, data centers, gaming and robotics.',
  tsla: 'Tesla manufactures electric vehicles, battery storage and solar products, and develops autonomous-driving and energy software.',
  eurusd: 'EUR/USD is the world’s most traded currency pair, expressing the value of the euro in US dollars. It is highly liquid and sensitive to ECB and Fed policy.',
  xauusd: 'Gold (XAU/USD) is a precious-metal safe-haven asset priced in US dollars per troy ounce, often moving inversely to real yields and the dollar.',
  wti: 'WTI crude is a light, sweet oil benchmark priced at Cushing, Oklahoma, widely used as a reference for North American energy markets.',
};

/** Headline indices shown on the overview page. */
export const INDICES: [label: string, val: number, chg: number][] = [
  ['S&P 500', 5431.6, 0.42],
  ['Nasdaq', 17688.88, 0.95],
  ['Dow Jones', 38589.16, -0.15],
  ['BTC', 67432.18, 2.34],
  ['Gold', 2334.5, 0.56],
  ['EUR/USD', 1.0842, 0.12],
  ['Crude', 78.42, -1.15],
  ['VIX', 12.66, -3.21],
];

/** Symbols scrolling in the top ticker tape. */
export const TAPE_IDS = ['btc', 'eth', 'sol', 'aapl', 'nvda', 'tsla', 'eurusd', 'xauusd', 'wti', 'msft', 'doge', 'gbpusd'];
