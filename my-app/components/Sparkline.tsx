import { sparkPoints } from '@/lib/market';
import { sparkStyle } from '@/lib/ui';

export function Sparkline({
  vals,
  chg,
  width,
  height,
}: {
  vals: number[];
  chg: number;
  width: number | string;
  height: number | string;
}) {
  return (
    <svg
      viewBox="0 0 120 34"
      preserveAspectRatio="none"
      style={{ width, height, display: 'block', flexShrink: 0 }}
      aria-hidden="true"
    >
      <polyline points={sparkPoints(vals)} style={sparkStyle(chg)} />
    </svg>
  );
}
