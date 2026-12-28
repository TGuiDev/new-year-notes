/** Tachinha que marca as mensagens fixadas, no lugar da fita. */
export function PushPin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 56" aria-hidden className={className}>
      <ellipse cx="29" cy="47" rx="13" ry="5" className="fill-tinta/30" />
      <path d="M22.5 30h3L24 50Z" className="fill-marinho" />
      <circle cx="24" cy="21" r="19" className="fill-coral" />
      <path d="M43 21a19 19 0 0 1-34 11.7a21 21 0 0 0 29-24A19 19 0 0 1 43 21Z" className="fill-marinho/25" />
      <path d="m24 9 3.5 7.6 8.3.9-6.200 5.600 1.800 8.200L24 27.1l-7.400 4.200 1.800-8.200-6.200-5.600 8.300-.9Z" className="fill-sol" />
    </svg>
  );
}
