"use client";

import { motion } from "motion/react";

/**
 * O ano ocupa a largura do cartaz, com duas sombras chapadas de impressão.
 * Não recebe o ponteiro: a caixa da fonte é mais alta que o desenho e cobriria o botão acima.
 */
export function GiantYear({ year }: { year: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none flex justify-center font-letreiro text-[clamp(6.5rem,32.5vw,38rem)] leading-[0.92] tracking-[-0.02em] text-sol select-none [text-shadow:0.022em_0.03em_0_var(--color-coral),0.044em_0.056em_0_var(--color-marinho)]"
    >
      {[...String(year)].map((digit, i) => (
        <motion.span
          key={i}
          initial={{ y: "-14%", rotate: i % 2 ? 5 : -5 }}
          animate={{ y: 0, rotate: 0 }}
          transition={{ type: "spring", stiffness: 170, damping: 9, delay: 0.08 * i }}
          className="inline-block"
        >
          {digit}
        </motion.span>
      ))}
    </div>
  );
}
