const LENGTH = 260;
const STEP = 64;
const band = (y: number) =>
  `M0 ${y}c65 -40 65 -40 130 0s65 40 130 0v32c-65 40 -65 40 -130 0s-65 -40 -130 0Z`;

/** Calçadão de Copacabana em pedra portuguesa. */
export function Sidewalk({ children }: { children: React.ReactNode }) {
  return (
    <footer className="relative flex min-h-48 items-center justify-center border-t-12 border-coral bg-creme px-5 py-12">
      <svg aria-hidden className="absolute inset-0 size-full">
        <defs>
          <pattern id="calcadao" width={LENGTH} height={STEP} patternUnits="userSpaceOnUse">
            {[-STEP, 0, STEP].map((y) => (
              <path key={y} d={band(y + 16)} className="fill-marinho" />
            ))}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#calcadao)" />
      </svg>
      <div className="relative">{children}</div>
    </footer>
  );
}
