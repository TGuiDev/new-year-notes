import type { Stamp } from "../schema";

const art: Record<Stamp, React.ReactNode> = {
  taca: (
    <>
      <path d="M15 8h18l-2 13a7 7 0 0 1-14 0Z" />
      <path d="M16 15h16M24 28v11M17 40h14" />
      <path d="M22 20v.01M26 23v.01M25 18v.01" strokeWidth="3" />
      <path d="M38 6v5M35.5 8.500h5M9 9v4M7 11h4" />
    </>
  ),
  estrela: (
    <>
      <path d="m24 6 4.6 11.2 12.1.9-9.3 7.8 3 11.800L24 31.300l-10.4 6.4 3-11.8-9.3-7.8 12.1-.9Z" />
      <path d="M5 8h5M7.5 5.5v5M40 40h4M42 38v4" />
    </>
  ),
  onda: (
    <>
      <path d="M5 34c8 0 9-20 22-20 9 0 13 7 11 13-2 5-9 5-9 0 0-3 3-4 5-3" />
      <path d="M5 40q5-4 9.5 0t9.5 0 9.5 0 9.5 0" />
      <path d="M13 32c3-4 5-10 11-12" />
    </>
  ),
  roma: (
    <>
      <path d="M24 13c10 0 16 6 16 14S33 42 24 42 8 35 8 27s6-14 16-14Z" />
      <path d="m18 14-2-8 5 3 3-4 3 4 5-3-2 8" />
      <path d="M24 21c6 0 9 4 9 8s-4 7-9 7-9-3-9-7 3-8 9-8Z" />
      <path d="M21 26v.01M27 26v.01M24 30v.01M19 30.500v.01M29 30.500v.01" strokeWidth="4" />
    </>
  ),
};

export function StampArt({ stamp, className }: { stamp: Stamp; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {art[stamp]}
    </svg>
  );
}
