/**
 * The words FNT uses, in the words a user would.
 *
 * Two rules at once. Speak the user's language rather than the system's,
 * and use one word per concept — "instrument" here is always an
 * instrument, never an asset on one screen and a symbol on the next.
 * Shared by the inline <Term> popovers and the help page, so the two can
 * never disagree.
 */
export const GLOSSARY = {
  instrument: {
    term: 'Instrument',
    definition: 'Anything FNT can track: a share, a cryptocurrency, a currency pair or a commodity. FNT calls all of them instruments.',
  },
  watchlist: {
    term: 'Watchlist',
    definition: 'Your own list of instruments to follow. Adding one puts it on the Watchlist page and lets it raise alerts.',
  },
  ticker: {
    term: 'Ticker',
    definition: 'The short code for an instrument, such as AAPL for Apple or BTC for Bitcoin. Searching by ticker is usually fastest.',
  },
  open: { term: 'Open', definition: 'The price at the start of the current trading session.' },
  prevClose: { term: 'Prev Close', definition: 'The price at the end of the previous trading session. Today’s change is measured from here.' },
  dayHigh: { term: 'Day High', definition: 'The highest price reached so far in the current session.' },
  dayLow: { term: 'Day Low', definition: 'The lowest price reached so far in the current session.' },
  range52: {
    term: '52-week range',
    definition: 'The highest and lowest price over the past year. The bar shows where the current price sits between the two.',
  },
  volume: {
    term: 'Volume',
    definition: 'How much of an instrument changed hands in a session. Tall bars mean heavy trading, which often accompanies big moves.',
  },
  change: {
    term: 'Change',
    definition: 'How far the price has moved today, as a percentage of the previous close. ▲ is a rise and ▼ is a fall, whichever colours you have chosen.',
  },
  sentiment: {
    term: 'Sentiment',
    definition:
      'FNT’s one-word read on an instrument — bullish, neutral or bearish — worked out from its own figures, not from a model. You can overrule it.',
  },
  score: {
    term: 'Score',
    definition: 'The sentiment expressed as a number from 0 to 100. Below 50 leans bearish, above 50 leans bullish.',
  },
  convention: {
    term: 'Colour convention',
    definition:
      'Whether green or red means a rise. Green-up is usual in Europe and the Americas; red-up is usual in much of East Asia. Change it in Settings.',
  },
} as const;

export type GlossaryKey = keyof typeof GLOSSARY;

/** Which glossary entry, if any, explains a statistics row label. */
export const STAT_TERMS: Record<string, GlossaryKey> = {
  Open: 'open',
  'Prev Close': 'prevClose',
  'Day High': 'dayHigh',
  'Day Low': 'dayLow',
  '52W High': 'range52',
  '52W Low': 'range52',
};
