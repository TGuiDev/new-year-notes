"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { confettiCannons } from "../confetti";
import { PALETTE_COUNT, PaperBurst } from "./paper-burst";

type Shot = { id: number; x: number; y: number; size: number; turn: number };
const MAX_SHOTS = 9;

/** A virada: fogos de papel abrindo pela tela e canhões de confete. */
export function Party() {
  const [shots, setShots] = useState<Shot[]>([]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    confettiCannons();
    const bursts = setInterval(() => {
      const shot = { id: id++, x: 4 + Math.random() * 92, y: 6 + Math.random() * 70, size: 150 + Math.random() * 230, turn: Math.random() * 60 };
      setShots((current) => [...current.slice(1 - MAX_SHOTS), shot]);
    }, 260);
    const cannons = setInterval(confettiCannons, 2400);
    return () => {
      clearInterval(bursts);
      clearInterval(cannons);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {shots.map(({ id, x, y, size, turn }) => (
        <div key={id} className="absolute -translate-1/2" style={{ left: `${x}%`, top: `${y}%`, width: size }}>
          <motion.div
            initial={{ scale: 0, rotate: turn }}
            animate={{ scale: [0, 1.1, 1, 0.9], rotate: turn + 40, opacity: [1, 1, 1, 0] }}
            transition={{ duration: 1.9, times: [0, 0.2, 0.7, 1], ease: "easeOut" }}
          >
            <PaperBurst palette={id % PALETTE_COUNT} className="w-full" />
          </motion.div>
        </div>
      ))}
    </div>
  );
}
