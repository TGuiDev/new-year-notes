import { cx } from "@/utils/cx";

const COLORS = ["bg-sol", "bg-coral", "bg-chiclete", "bg-creme", "bg-jade"];

/** Papel picado espalhado no fundo. A semente fixa dá o mesmo desenho no servidor e no navegador. */
export function Scraps({ count, seed }: { count: number; seed: number }) {
  const scraps = [];
  let state = seed;
  const next = () => (state = (state * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < count; i++) {
    scraps.push({ left: `${(next() * 100).toFixed(2)}%`, top: `${(next() * 100).toFixed(2)}%`, width: Math.round(7 + next() * 8), height: Math.round(5 + next() * 4), rotate: `${Math.round(next() * 180)}deg` });
  }
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {scraps.map((style, i) => (
        <span key={i} className={cx("absolute", COLORS[i % COLORS.length])} style={style} />
      ))}
    </div>
  );
}
