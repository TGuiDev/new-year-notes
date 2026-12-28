"use client";

import { Reorder, useDragControls } from "motion/react";
import { RiArrowDownLine, RiArrowUpLine, RiDraggable, RiUnpinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import type { Note } from "@/features/notes/schema";

type Actions = {
  /** Muda só a tela, enquanto a mensagem é arrastada. */
  onPreview: (notes: Note[]) => void;
  onSave: (notes: Note[]) => void;
  onUnpin: (note: Note) => void;
};

function PinnedRow({ note, index, notes, onSave, onUnpin }: { note: Note; index: number; notes: Note[] } & Actions) {
  const controls = useDragControls();
  const move = (step: number) => {
    const next = notes.filter((n) => n.id !== note.id);
    next.splice(index + step, 0, note);
    onSave(next);
  };
  return (
    <Reorder.Item
      value={note}
      dragListener={false}
      dragControls={controls}
      onDragEnd={() => onSave(notes)}
      className="relative flex flex-wrap items-center gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 select-none"
    >
      <span aria-hidden onPointerDown={(e) => controls.start(e)} className="flex size-11 cursor-grab touch-none items-center justify-center active:cursor-grabbing">
        <RiDraggable className="size-5 text-foreground-icon-secondary" />
      </span>
      <span className="font-letreiro text-2xl text-sol">{index + 1}</span>
      <div className="min-w-0 flex-1 basis-40">
        <p className="truncate text-body-medium text-text-primary">{note.name}</p>
        <p className="truncate text-body-regular text-text-secondary">{note.message}</p>
      </div>
      <div className="ms-auto flex gap-2">
        <Button variant="secondary" iconOnly leadingIcon={RiArrowUpLine} aria-label={`Subir a mensagem de ${note.name}`} disabled={index === 0} onClick={() => move(-1)} className="size-11 disabled:opacity-50" />
        <Button variant="secondary" iconOnly leadingIcon={RiArrowDownLine} aria-label={`Descer a mensagem de ${note.name}`} disabled={index === notes.length - 1} onClick={() => move(1)} className="size-11 disabled:opacity-50" />
        <Button variant="secondary" iconOnly leadingIcon={RiUnpinLine} aria-label={`Desafixar a mensagem de ${note.name}`} onClick={() => onUnpin(note)} className="size-11" />
      </div>
    </Reorder.Item>
  );
}

export function PinnedList({ notes, ...actions }: { notes: Note[] } & Actions) {
  return (
    <Reorder.Group axis="y" values={notes} onReorder={actions.onPreview} className="flex flex-col gap-3">
      {notes.map((note, index) => (
        <PinnedRow key={note.id} note={note} index={index} notes={notes} {...actions} />
      ))}
    </Reorder.Group>
  );
}
