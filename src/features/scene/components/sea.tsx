/** Um trecho de onda em arcos, repetido na largura toda. */
function wavePath(y: number, amplitude: number, length: number) {
  let d = `M-100 ${y}`;
  for (let x = -100; x < 1500; x += length) {
    d += ` q${length / 4} ${-amplitude} ${length / 2} 0 t${length / 2} 0`;
  }
  return `${d} V260 H-100 Z`;
}

const FILLS = ["#2f6f86", "#296580", "#245a78", "#1f4f70", "#1a4466", "#16385a", "#122d4d"];

/** São sete ondas, como as que se pula na virada. */
export function Sea() {
  return (
    <div aria-hidden className="relative h-40 overflow-hidden bg-aurora sm:h-56">
      <svg viewBox="0 0 1400 240" preserveAspectRatio="none" className="absolute inset-0 -mx-[4%] h-full w-[108%]">
        {FILLS.map((fill, i) => (
          <path
            key={fill}
            d={wavePath(22 + i * 30, 7 + i * 2.2, 150 + i * 42)}
            fill={fill}
            stroke="#f4f7fb"
            strokeOpacity={0.14 + i * 0.05}
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
            className="animate-onda"
            style={{ animationDuration: `${12 - i}s`, animationDelay: `${-i * 1.7}s` }}
          />
        ))}
      </svg>
    </div>
  );
}
