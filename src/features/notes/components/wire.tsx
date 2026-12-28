const BULBS = [0.1, 0.27, 0.73, 0.9];
const DROP = 112;

/** Um vão do varal. Emendado nos vizinhos, forma o fio contínuo da linha. */
export function Wire({ index }: { index: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-1 h-10">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="size-full overflow-visible">
        <path d="M0 0Q50 56 100 0" fill="none" stroke="#0a1330" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      {BULBS.map((t, i) => (
        <span
          key={t}
          className="absolute h-3.5 w-2.5 -translate-x-1/2 animate-piscar rounded-[45%_45%_50%_50%] bg-luz shadow-[0_0_14px_3px_rgb(255_209_102/0.55)]"
          style={{ left: `${t * 100}%`, top: DROP * t * (1 - t), animationDelay: `${((index * 4 + i) * 0.7) % 4}s` }}
        />
      ))}
    </div>
  );
}
