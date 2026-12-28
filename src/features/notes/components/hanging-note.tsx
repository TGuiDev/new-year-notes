"use client";

import { motion, useAnimationControls, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import type { Note } from "../schema";
import { PaperNote } from "./paper";
import { Wire } from "./wire";

const tiltOf = (id: number) => (((id * 37) % 7) - 3) * 0.75;

export function HangingNote({ note, index, fresh, onOpen, onLanded }: {
  note: Note;
  index: number;
  /** Acabou de ser enviada por este visitante: voa até o varal. */
  fresh: boolean;
  onOpen: () => void;
  onLanded: (element: HTMLElement) => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const controls = useAnimationControls();
  const reduced = useReducedMotion();
  const tilt = tiltOf(note.id);

  useEffect(() => {
    const element = ref.current;
    if (!fresh || !element) return;
    element.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    if (reduced) return;
    let active = true;
    controls.set({ x: 0, y: innerHeight * 0.7, scale: 0.35, rotate: tilt - 50 });
    void controls
      .start({ y: 0, scale: 1, rotate: tilt, transition: { type: "spring", stiffness: 55, damping: 11, delay: 0.35 } })
      .then(() => active && onLanded(element));
    return () => {
      active = false;
    };
    // Só na chegada da nota.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const swing = () => {
    if (reduced) return;
    void controls.start({
      rotate: [null, tilt + 3.5, tilt - 2.5, tilt + 1.2, tilt],
      transition: { duration: 1.3, ease: "easeInOut" },
    });
  };

  return (
    <li ref={ref} className="relative flex justify-center px-5 pb-12">
      <Wire index={index} />
      <motion.article
        animate={controls}
        style={{ rotate: tilt, transformOrigin: "50% 0" }}
        onHoverStart={swing}
        className="relative mt-6 w-full max-w-80"
      >
        <span aria-hidden className="absolute -top-2 left-1/2 z-1 h-7 w-2.5 -translate-x-1/2 rounded-xs bg-aurora shadow-papel after:absolute after:inset-x-0 after:top-2.5 after:h-0.5 after:bg-tinta/50" />
        <PaperNote note={note} clamp />
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Abrir a mensagem de ${note.name}`}
          className="absolute inset-0 cursor-pointer rounded-xs outline-none focus-visible:ring-3 focus-visible:ring-luz focus-visible:ring-offset-2 focus-visible:ring-offset-noite"
        />
      </motion.article>
    </li>
  );
}
