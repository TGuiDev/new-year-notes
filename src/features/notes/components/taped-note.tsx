"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { cx } from "@/utils/cx";
import type { Note } from "../schema";
import { PaperNote } from "./paper";

const TAPES = ["bg-coral", "bg-jade", "bg-chiclete", "bg-sol"];
/** Desníveis que tiram a cara de grade. Valem só quando há mais de uma coluna. */
const DROPS = ["", "sm:mt-10", "sm:mt-4", "sm:mt-14", "sm:mt-7"];
const tiltOf = (id: number) => [-3.5, 2.4, -1.8, 3.2, -2.6, 1.6, 3.8][id % 7];

export function TapedNote({ note, fresh, onOpen, onStuck }: {
  note: Note;
  /** Acabou de ser enviada por este visitante: é colada na frente dele. */
  fresh: boolean;
  onOpen: () => void;
  onStuck: (element: HTMLElement) => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const reduced = useReducedMotion();
  const tilt = tiltOf(note.id);

  useEffect(() => {
    if (fresh) ref.current?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
  }, [fresh, reduced]);

  return (
    <li ref={ref} className={cx("flex justify-center", fresh && "relative z-10", DROPS[note.id % DROPS.length])}>
      <motion.article
        initial={fresh ? { scale: 2.1, rotate: tilt + 22, opacity: 0 } : false}
        animate={{ scale: 1, rotate: tilt, opacity: 1 }}
        transition={fresh ? { type: "spring", stiffness: 210, damping: 17, delay: 0.55, opacity: { duration: 0.15, delay: 0.55 } } : { type: "spring", stiffness: 260, damping: 14 }}
        onAnimationComplete={() => fresh && ref.current && onStuck(ref.current)}
        whileHover={{ scale: 1.04, rotate: tilt * 0.2 }}
        className="relative w-full max-w-84"
      >
        <PaperNote note={note} clamp />
        <span aria-hidden className={cx("fita absolute -top-4 left-1/2 h-8 w-28 -translate-x-1/2", note.id % 2 ? "rotate-3" : "-rotate-3", TAPES[note.id % TAPES.length])} />
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Abrir a mensagem de ${note.name}`}
          className="absolute inset-0 cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-border-focus-ring focus-visible:ring-offset-3 focus-visible:ring-offset-marinho"
        />
      </motion.article>
    </li>
  );
}
