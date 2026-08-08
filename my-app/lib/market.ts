import { Category, DESC, NEWS, RAW, RawAsset } from './data';

export type Asset = RawAsset & {
  /** 30-point simulated price series used for sparklines. */
  vals: number[];
};

/** Lehmer generator — deterministic, so server and client render identically. */
function lehmer(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => ((s = (s * 16807) % 2147483647), (s - 1) / 2147483646);
}

/** Sine-based hash generator, seeded per call site. */
export function sineRng(seed: number) {
  let x = seed;
  return () => ((x = Math.sin(x) * 10000), x - Math.floor(x));
}

export const ASSETS: Asset[] = RAW.map((a, i) => {
  const rnd = lehmer(i * 97 + 13);
  const n = 30;
  const vals: number[] = [];
  let v = 100;
  const drift = a.chg / n / 1.6;
  for (let k = 0; k < n; k++) {
    v += drift + (rnd() - 0.5) * (Math.abs(a.chg) * 0.45 + 1.1);
    vals.push(v);
  }
  return { ...a, vals };
});

export const BY_ID: Record<string, Asset> = Object.fromEntries(ASSETS.map((a) => [a.id, a]));

export function getAsset(id: string): Asset | undefined {
  return BY_ID[id];
}

/** Points string for a <polyline> sparkline. */
export function sparkPoints(vals: number[], w = 120, h = 34): string {
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const r = max - min || 1;
  const pad = 3;
  return vals
    .map((v, i) => ((i / (vals.length - 1)) * w).toFixed(1) + ',' + (h - pad - ((v - min) / r) * (h - pad * 2)).toFixed(1))
    .join(' ');
}

export function fmtPrice(v: number, cat: Category): string {
  if (cat === 'forex') return v.toFixed(v < 10 ? 4 : 2);
  if (v >= 1000) return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (v >= 1) return v.toFixed(2);
  return v.toFixed(4);
}

export function prefix(cat: Category): string {
  return cat === 'forex' ? '' : '$';
}

/** Price with its currency prefix, e.g. `$67,432.18`. */
export function priceLabel(a: Pick<Asset, 'price' | 'cat'>): string {
  return prefix(a.cat) + fmtPrice(a.price, a.cat);
}

export function fmtChange(p: number): string {
  return (p >= 0 ? '+' : '') + p.toFixed(2) + '%';
}

export function arrow(chg: number): string {
  return chg >= 0 ? '▲' : '▼';
}

/**
 * Direction as a glyph plus a signed number.
 *
 * Colour alone must never carry meaning — roughly one man in twelve
 * cannot separate the red from the green, and the up/down colour
 * convention itself is a user setting here, so the arrow and the sign
 * are the parts that always survive.
 */
export function changeText(chg: number): string {
  return `${arrow(chg)} ${fmtChange(chg)}`;
}

/** Same information spelled out for a screen reader. */
export function changeAria(chg: number): string {
  return `${chg >= 0 ? 'up' : 'down'} ${Math.abs(chg).toFixed(2)} percent`;
}

export function catLabel(c: Category | string): string {
  return ({ crypto: 'Crypto', stocks: 'Stocks', forex: 'Forex', commodities: 'Commodities' } as Record<string, string>)[c] || c;
}

export function catColor(c: Category | string): string {
  return ({ crypto: '#f7931a', stocks: '#3b82f6', forex: '#8b5cf6', commodities: '#d4af37' } as Record<string, string>)[c] || '#888';
}

export type Stats = {
  rows: [key: string, value: string][];
  /** Position of the last price within the 52-week range, 2–98. */
  pos: number;
  lo: string;
  hi: string;
};

export function stats(a: Asset): Stats {
  const p = a.price;
  const prev = p / (1 + a.chg / 100);
  const high = p * (1 + (Math.abs(a.chg) / 100) * 0.5 + 0.004);
  const low = prev * (1 - (Math.abs(a.chg) / 100) * 0.4 - 0.003);
  const open = prev * (1 + (a.chg / 100) * 0.3);
  const lo52 = p * 0.62;
  const hi52 = p * 1.28;
  const pos = Math.max(2, Math.min(98, ((p - lo52) / (hi52 - lo52 || 1)) * 100));
  const f = (v: number) => prefix(a.cat) + fmtPrice(v, a.cat);
  return {
    rows: [
      ['Open', f(open)],
      ['Prev Close', f(prev)],
      ['Day High', f(high)],
      ['Day Low', f(low)],
      ['52W High', f(hi52)],
      ['52W Low', f(lo52)],
    ],
    pos,
    lo: f(lo52),
    hi: f(hi52),
  };
}

export type VolBar = { height: string; up: boolean };

/** 32 simulated session volume bars. */
export function volBars(a: Asset): VolBar[] {
  const rnd = sineRng(a.id.length * 31 + a.sym.length + 7);
  const bars: VolBar[] = [];
  for (let i = 0; i < 32; i++) {
    const up = rnd() > 0.46;
    bars.push({ up, height: (16 + rnd() * 84).toFixed(0) + '%' });
  }
  return bars;
}

export function tvUrl(tv: string, theme: string): string {
  const t = theme === 'light' ? 'light' : 'dark';
  const e = encodeURIComponent(tv);
  return (
    'https://s.tradingview.com/widgetembed/?frameElementId=tv_' +
    e +
    '&symbol=' +
    e +
    '&interval=D&hidesidetoolbar=0&symboledit=1&saveimage=0&toolbarbg=' +
    (t === 'light' ? 'f4f4f5' : '09090b') +
    '&studies=%5B%5D&theme=' +
    t +
    '&style=1&timezone=Etc%2FUTC&withdateranges=1&hideideas=1'
  );
}

export function description(a: Asset): string {
  return (
    DESC[a.id] ||
    `${a.name} (${a.sym}) is a ${catLabel(a.cat).toLowerCase()} instrument tracked by FNT. Live price action is shown in the chart above; this overview uses simulated reference data.`
  );
}

export function relatedNews(a: Asset, limit = 6) {
  return NEWS.filter((n) => n.syms.includes(a.id) || n.cat === a.cat).slice(0, limit);
}

/** 60-point series behind the home "Market Overview" chart. */
export function marketOverview(w = 1000, h = 240) {
  const rnd = sineRng(7);
  let v = 100;
  const mv: number[] = [];
  for (let i = 0; i < 60; i++) {
    v += (rnd() - 0.4) * 2.3;
    mv.push(v);
  }
  const mn = Math.min(...mv);
  const mx = Math.max(...mv);
  const rr = mx - mn || 1;
  const pad = 12;
  const pts = mv.map((val, i) => [(i / (mv.length - 1)) * w, h - pad - ((val - mn) / rr) * (h - pad * 2)]);
  const line = 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
  const chg = ((mv[mv.length - 1] - mv[0]) / mv[0]) * 100;
  return { line, area: `${line} L${w} ${h} L0 ${h} Z`, chg };
}
