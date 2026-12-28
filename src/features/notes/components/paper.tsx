import { cx } from "@/utils/cx";
import { handOptions, paperOptions } from "../options";
import type { NoteInput } from "../schema";
import { StampArt } from "./stamp";

/** O papel da mensagem. O mesmo desenho serve ao varal, à prévia e à leitura. */
export function PaperNote({ note, clamp = false, className }: { note: NoteInput; clamp?: boolean; className?: string }) {
  const hand = handOptions[note.hand].className;
  return (
    <div
      className={cx(
        "relative flex min-h-44 w-full flex-col gap-4 rounded-xs p-5 pt-7 text-tinta shadow-papel transition-colors duration-300",
        paperOptions[note.paper].className,
        className,
      )}
    >
      <p className={cx("flex-1 break-words whitespace-pre-wrap", clamp && "line-clamp-8 flex-none", hand)}>{note.message}</p>
      <div className="mt-auto flex items-end justify-between gap-3">
        <p className={cx("min-w-0 pb-1 font-bold break-words", hand)}>{note.name}</p>
        <StampArt stamp={note.stamp} className="size-11 shrink-0 -rotate-12 opacity-75" />
      </div>
    </div>
  );
}
