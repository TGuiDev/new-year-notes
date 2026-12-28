"use client";

import { AnimatePresence, motion } from "motion/react";
import { site } from "@/shared/config/site";

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export function Countdown({ seconds }: { seconds: number | null }) {
  if (seconds === 0) return <p className="font-letreiro text-4xl leading-tight text-sol sm:text-5xl">Feliz {site.year}!</p>;

  const s = seconds ?? 0;
  const parts = [
    { value: Math.floor(s / 86400), one: "dia", many: "dias" },
    { value: Math.floor(s / 3600) % 24, one: "hora", many: "horas" },
    { value: Math.floor(s / 60) % 60, one: "minuto", many: "minutos" },
    { value: s % 60, one: "segundo", many: "segundos" },
  ];
  return (
    <div role="timer" aria-label={`Contagem até ${site.year}, no horário de Brasília`} className="flex gap-4 sm:gap-7">
      {parts.map(({ value, one, many }) => {
        const text = seconds === null ? "--" : String(value).padStart(2, "0");
        return (
          <div key={one} className="flex flex-col">
            <span className="relative flex overflow-hidden font-letreiro py-1 text-3xl leading-[1.35] text-sol sm:text-[2.75rem]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={text}
                  initial={{ y: "60%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: "-60%", opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="min-w-[1.55em] pe-1"
                >
                  {text}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="text-body-regular text-text-secondary">{plural(value, one, many)}</span>
          </div>
        );
      })}
    </div>
  );
}
