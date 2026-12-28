const format = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" });

/** Carimbo com a data em que a mensagem foi colada. */
export function Postmark({ date, className }: { date: Date; className?: string }) {
  const part = Object.fromEntries(format.formatToParts(date).map((p) => [p.type, p.value]));
  return (
    <svg viewBox="0 0 104 62" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden className={className}>
      <circle cx="31" cy="31" r="28" />
      <circle cx="31" cy="31" r="20" />
      {[18, 27, 36, 45].map((y) => (
        <path key={y} d={`M61 ${y}q7-5 14 0t14 0 13 0`} />
      ))}
      <g fill="currentColor" stroke="none" textAnchor="middle" fontSize="9" className="font-maquina">
        <text x="31" y="29">{`${part.day} ${part.month.replace(".", "").toUpperCase()}`}</text>
        <text x="31" y="40">{part.year}</text>
      </g>
    </svg>
  );
}
