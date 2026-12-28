"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RiDeleteBinLine } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { AlertDialog } from "@/components/base/modal/modal";
import { toast } from "@/components/base/toast/toast";
import type { Note, NotePage } from "@/features/notes/schema";
import { ApiError, api } from "@/shared/lib/api";

export function AdminNotes({ initial }: { initial: NotePage }) {
  const router = useRouter();
  const [notes, setNotes] = useState(initial.notes);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [target, setTarget] = useState<Note | null>(null);

  const fail = (error: unknown) => {
    toast.error((error as Error).message);
    if (error instanceof ApiError && error.status === 401) router.refresh();
  };

  const remove = async (note: Note) => {
    try {
      await api(`/api/admin/notes/${note.id}`, "DELETE");
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 404)) {
        fail(error);
        throw error;
      }
    }
    setNotes((current) => current.filter((n) => n.id !== note.id));
    toast.success("Mensagem apagada.");
  };

  const loadMore = async () => {
    try {
      const page = await api<NotePage>(`/api/notes?cursor=${cursor}`);
      setNotes((current) => [...current, ...page.notes]);
      setCursor(page.nextCursor);
    } catch (error) {
      fail(error);
    }
  };

  const leave = () => api("/api/admin/session", "DELETE").then(() => router.refresh(), fail);

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-letreiro text-4xl">Cuidar do mural</h1>
        <div className="flex gap-2">
          <ButtonLink variant="secondary" href="/" className="h-11 px-4">Ver o mural</ButtonLink>
          <Button variant="secondary" onClick={leave} className="h-11 px-4">Sair</Button>
        </div>
      </header>
      {notes.length === 0 && <p className="text-body-regular text-text-secondary">Nenhuma mensagem no mural ainda.</p>}
      <ul className="flex flex-col gap-3">
        {notes.map((note) => (
          <li key={note.id} className="flex items-start gap-4 rounded-3xl border border-border-button-default bg-background-full p-5">
            <div className="min-w-0 flex-1">
              <p className="text-body-medium text-text-primary">{note.name}</p>
              <p className="text-body-regular break-words whitespace-pre-wrap text-text-secondary">{note.message}</p>
            </div>
            <Button variant="secondary" iconOnly leadingIcon={RiDeleteBinLine} aria-label={`Apagar a mensagem de ${note.name}`} onClick={() => setTarget(note)} className="size-11" />
          </li>
        ))}
      </ul>
      {cursor !== null && <Button variant="secondary" onClick={loadMore} className="h-11 self-center px-4">Ver mensagens anteriores</Button>}
      <AlertDialog
        isOpen={!!target}
        onOpenChange={(open) => !open && setTarget(null)}
        title={`Apagar a mensagem de ${target?.name ?? ""}?`}
        description="Ela sai do mural e não pode ser recuperada."
        confirmLabel="Apagar mensagem"
        cancelLabel="Cancelar"
        pendingLabel="Apagando…"
        onConfirm={() => (target ? remove(target) : undefined)}
      />
    </>
  );
}
