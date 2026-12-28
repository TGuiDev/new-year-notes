"use client";

import { CloseButton } from "@/components/base/buttons/close-button";
import { Modal } from "@/components/base/modal/modal";
import { paperOptions } from "../options";
import type { Note } from "../schema";
import { PaperNote } from "./paper";

const date = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export function ReadModal({ note, onClose }: { note: Note | null; onClose: () => void }) {
  return (
    <Modal
      isOpen={!!note}
      onOpenChange={(open) => !open && onClose()}
      aria-label={note ? `Mensagem de ${note.name}` : "Mensagem"}
      className="gap-4 overflow-y-auto px-4"
    >
      {note && (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-body-regular text-text-secondary">
              Papel {paperOptions[note.paper].color}, de {paperOptions[note.paper].wish.toLowerCase()} · {date.format(new Date(note.createdAt))}
            </p>
            <CloseButton size="sm" aria-label="Fechar" onClick={onClose} className="shrink-0" />
          </div>
          <PaperNote note={note} className="min-h-72 p-7 text-xl" />
        </>
      )}
    </Modal>
  );
}
