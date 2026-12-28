import { cx } from "@/utils/cx";
import { handOptions, paperOptions } from "../options";
import type { NoteInput } from "../schema";
import { Postmark } from "./postmark";
import { StampArt } from "./stamp";

/** O papel da mensagem. O mesmo desenho serve ao mural, à prévia e à leitura. */
export function PaperNote({ note, clamp = false, className }: {
  note: NoteInput & { createdAt?: string };
  clamp?: boolean;
  className?: string;
}) {
  const hand = handOptions[note.hand].className;
  return (
    <div
      className={cx(
        "papel relative flex min-h-48 w-full flex-col gap-4 p-5 pt-8 text-tinta shadow-recorte transition-[background-color,box-shadow] duration-500 ease-out",
        paperOptions[note.paper].className,
        className,
      )}
    >
      <p className={cx("flex-1 break-words whitespace-pre-wrap", clamp && "line-clamp-8 flex-none", hand)}>{note.message}</p>
      <div className="relative mt-auto flex items-end justify-between gap-3">
        {note.createdAt && <Postmark date={new Date(note.createdAt)} className="absolute end-9 -bottom-1 w-24 -rotate-14 opacity-30" />}
        <p className={cx("relative min-w-0 pb-1 font-bold break-words", hand)}>{note.name}</p>
        <StampArt stamp={note.stamp} className="relative size-12 shrink-0 -rotate-12 opacity-85" />
      </div>
    </div>
  );
}
