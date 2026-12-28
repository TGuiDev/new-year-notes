// Posições fixas (gerador simples com semente), iguais no servidor e no navegador.
let seed = 2027;
const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const stars = Array.from({ length: 80 }, () => ({
  x: (next() * 100).toFixed(2),
  y: (next() * 100).toFixed(2),
  size: 1 + Math.round(next() * 1.4),
  delay: (next() * 4).toFixed(1),
}));

export function Stars() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-dvh overflow-hidden">
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute animate-piscar rounded-full bg-espuma/70"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
        />
      ))}
    </div>
  );
}
