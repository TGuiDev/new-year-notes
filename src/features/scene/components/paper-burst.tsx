import { cx } from "@/utils/cx";

const PALETTES = [
  ["fill-coral", "fill-chiclete", "fill-sol"],
  ["fill-sol", "fill-creme", "fill-chiclete"],
  ["fill-jade", "fill-creme", "fill-sol"],
  ["fill-jade", "fill-sol", "fill-creme"],
  ["fill-chiclete", "fill-coral", "fill-creme"],
] as const;

export const PALETTE_COUNT = PALETTES.length;
const RAYS = 22;

/** Fogo de artifício em papel recortado. */
export function PaperBurst({ palette, spin = false, className }: { palette: number; spin?: boolean; className?: string }) {
  const [main, second, dots] = PALETTES[palette % PALETTES.length];
  return (
    <svg viewBox="-120 -120 240 240" aria-hidden className={cx("pointer-events-none", spin && "animate-girar", className)}>
      {Array.from({ length: RAYS }, (_, i) => {
        const long = i % 2 === 1;
        const length = long ? 92 : 70;
        return (
          <g key={i} transform={`rotate(${(i / RAYS) * 360})`}>
            <path d={`M-1.5 -30L-5.5 ${-length}Q0 ${-length - 9} 5.5 ${-length}L1.5 -30Z`} className={long ? main : second} />
            <circle cy={-length - 16} r={long ? 4.2 : 2.8} className={dots} />
          </g>
        );
      })}
      <circle r="20" className={dots} />
      <circle r="10" className={main} />
    </svg>
  );
}
