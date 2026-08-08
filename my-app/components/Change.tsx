import { changeAria, changeText } from '@/lib/market';
import { changeStyle } from '@/lib/ui';

/**
 * A price change, rendered so it survives every way of reading it:
 * colour for the glancing eye, an arrow glyph for colour-blind users
 * and for whichever up/down colour convention is configured, a signed
 * number for everyone, and a spoken form for screen readers.
 */
export function Change({ chg, fontSize = 13 }: { chg: number; fontSize?: number }) {
  return (
    <span style={changeStyle(chg, fontSize)}>
      <span aria-hidden="true">{changeText(chg)}</span>
      <span className="fnt-sr-only">{changeAria(chg)}</span>
    </span>
  );
}
