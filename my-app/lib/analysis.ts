import { NEWS } from './data';
import { Asset, catLabel, fmtChange, priceLabel, relatedNews, sineRng, stats } from './market';

export type Sentiment = 'bullish' | 'neutral' | 'bearish';
export type Tone = 'up' | 'down' | 'flat';

export type Signal = { label: string; value: string; tone: Tone };

export type Analysis = {
  sentiment: Sentiment;
  /** 0–100, where 50 is neutral. */
  score: number;
  confidence: 'low' | 'medium' | 'high';
  summary: string;
  bull: string[];
  bear: string[];
  signals: Signal[];
  horizon: string;
};

/** Stable numeric seed for a symbol id, so the same symbol always reads the same. */
function seedOf(id: string): number {
  let h = 17;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 100000;
  return h + 1;
}

/**
 * Whether this attempt "fails".
 *
 * Real generation fails sometimes, and an app that only ever shows the
 * happy path has no recovery route to evaluate. Seeded rather than
 * random, so a given symbol fails on the same attempt every time and
 * the failure state can actually be found again — roughly one symbol in
 * six on the first attempt, and the retry always succeeds.
 */
export function simulateFailure(id: string, attempt: number): boolean {
  if (attempt > 0) return false;
  return seedOf(id) % 6 === 0;
}

/** Standard deviation of the simulated series, as a percentage of its mean. */
function volatility(vals: number[]): number {
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length;
  return (Math.sqrt(variance) / mean) * 100;
}

/**
 * Deterministic mock "AI" analysis.
 *
 * Nothing is sent to a model. Every field is derived from data the app already
 * has — day change, position in the 52-week range, series volatility, category
 * and matching headlines — then phrased with seeded template picks so each
 * symbol reads distinctly and never changes between renders.
 *
 * `nonce` is bumped by the Regenerate button to produce a different phrasing of
 * the same underlying read.
 */
export function analyze(a: Asset, nonce = 0): Analysis {
  const rnd = sineRng(seedOf(a.id) + nonce * 977);
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rnd() * arr.length) % arr.length];

  const st = stats(a);
  const vol = volatility(a.vals);
  const news = relatedNews(a, 12);
  const direct = NEWS.filter((n) => n.syms.includes(a.id)).length;
  const cat = catLabel(a.cat);

  // Score: day change dominates, 52-week position and news flow nudge it.
  const momentum = Math.max(-30, Math.min(30, a.chg * 5));
  const range = (st.pos - 50) * 0.28;
  const flow = direct * 3.5 + (news.length - 4) * 0.6;
  const jitter = (rnd() - 0.5) * 8;
  const score = Math.round(Math.max(4, Math.min(96, 50 + momentum + range + flow + jitter)));

  const sentiment: Sentiment = score >= 60 ? 'bullish' : score <= 40 ? 'bearish' : 'neutral';
  const confidence = direct >= 1 && Math.abs(a.chg) > 1.5 ? 'high' : Math.abs(a.chg) > 0.5 || direct >= 1 ? 'medium' : 'low';

  const signals: Signal[] = [
    { label: 'Momentum', value: fmtChange(a.chg) + ' today', tone: a.chg >= 0 ? 'up' : 'down' },
    { label: '52W position', value: Math.round(st.pos) + '% of range', tone: st.pos > 66 ? 'up' : st.pos < 33 ? 'down' : 'flat' },
    { label: 'Volatility', value: vol > 3.5 ? 'Elevated' : vol > 1.8 ? 'Moderate' : 'Subdued', tone: vol > 3.5 ? 'down' : 'flat' },
    { label: 'News flow', value: direct > 0 ? `${direct} direct · ${news.length} sector` : `${news.length} sector`, tone: direct > 0 ? 'up' : 'flat' },
  ];

  const up = a.chg >= 0;
  const dir = up ? 'higher' : 'lower';
  const mag = Math.abs(a.chg);
  const pace = mag > 4 ? 'sharply' : mag > 1.5 ? 'firmly' : 'modestly';

  const openers = [
    `${a.sym} is trading ${pace} ${dir} at ${priceLabel(a)}, ${fmtChange(a.chg)} on the session.`,
    `At ${priceLabel(a)}, ${a.sym} sits ${fmtChange(a.chg)} on the day and ${Math.round(st.pos)}% of the way through its 52-week range.`,
    `${a.name} is ${pace} ${dir} today (${fmtChange(a.chg)}), with price action holding around ${priceLabel(a)}.`,
  ];

  const middles = up
    ? [
        `Buyers have kept control across the recent sessions, and the ${vol > 3 ? 'wide' : 'contained'} intraday range suggests ${vol > 3 ? 'the move is being chased' : 'orderly accumulation'}.`,
        `The advance has come with ${vol > 3 ? 'expanding' : 'steady'} volatility, which usually favors continuation while the recent low holds.`,
        `Momentum is constructive: the series has trended up over the simulated window without giving back the bulk of its gains.`,
      ]
    : [
        `Sellers have had the upper hand, and the ${vol > 3 ? 'wide' : 'narrow'} range points to ${vol > 3 ? 'active distribution' : 'drift rather than panic'}.`,
        `The pullback has been ${mag > 2 ? 'decisive' : 'shallow'} so far, keeping the broader structure ${st.pos > 55 ? 'intact' : 'under pressure'}.`,
        `Momentum has rolled over on the short-term series, and rallies have been sold into rather than extended.`,
      ];

  const closers = [
    direct > 0
      ? `Headline flow is the near-term swing factor: ${direct} ${direct === 1 ? 'story names' : 'stories name'} ${a.sym} directly.`
      : `No headlines name ${a.sym} directly right now, so it is largely tracking the wider ${cat.toLowerCase()} tape.`,
    `Positioning read is ${sentiment}, ${confidence} confidence, on ${score}/100.`,
  ];

  const summary = `${pick(openers)} ${pick(middles)} ${closers[0]}`;

  const bullPool = [
    `Day change of ${fmtChange(a.chg)} ${up ? 'keeps' : 'leaves'} short-term momentum ${up ? 'on the buyers’ side' : 'available for a mean-reversion bounce'}.`,
    `Price sits ${Math.round(st.pos)}% through the 52-week range (${st.lo} – ${st.hi}), ${st.pos < 45 ? 'leaving room to the upside' : 'confirming an established uptrend'}.`,
    `${vol > 3.5 ? 'Elevated volatility widens the payoff on a correct directional call.' : 'Subdued volatility keeps position sizing and stop placement straightforward.'}`,
    direct > 0
      ? `Recent coverage — "${news[0]?.headline ?? 'sector headlines'}" — gives the move a narrative to trade against.`
      : `Quiet news flow means price is driven by the ${cat.toLowerCase()} complex rather than single-name risk.`,
    `Liquidity in ${cat.toLowerCase()} names like ${a.sym} keeps spreads tight for both entries and exits.`,
  ];

  const bearPool = [
    `${up ? 'The move up is already extended intraday; late entries carry poor risk/reward.' : `A ${fmtChange(a.chg)} session confirms sellers are still in control.`}`,
    `${st.pos > 75 ? `Price is near the top of its 52-week range (${st.hi}), where supply historically appears.` : `Price is ${Math.round(st.pos)}% through the range, with ${st.lo} the level bulls cannot afford to lose.`}`,
    `${vol > 3.5 ? 'Volatility is elevated, so stops need width and drawdowns will be uncomfortable.' : 'Low volatility can mask a building imbalance that resolves abruptly.'}`,
    `All figures here are simulated; there is no live order book, earnings calendar or macro feed behind this read.`,
    `${cat} exposure carries correlated risk — a broad risk-off move overwhelms single-symbol setups.`,
  ];

  const shuffle = <T,>(arr: T[]) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const horizons = ['Short term · 1–4 weeks', 'Swing · 2–6 weeks', 'Near term · days to weeks'];

  return {
    sentiment,
    score,
    confidence,
    summary: `${summary} ${closers[1]}`,
    bull: shuffle(bullPool).slice(0, 3),
    bear: shuffle(bearPool).slice(0, 3),
    signals,
    horizon: pick(horizons),
  };
}
