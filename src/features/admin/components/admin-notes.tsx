"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { RiDeleteBinLine, RiEyeLine, RiEyeOffLine, RiPushpinLine } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { AlertDialog } from "@/components/base/modal/modal";
import { toast } from "@/components/base/toast/toast";
import type { Note, NotePage } from "@/features/notes/schema";
import { ApiError, api } from "@/shared/lib/api";
import { cx } from "@/utils/cx";
import { PinnedList } from "./pinned-list";

export function AdminNotes({ initial }: { initial: NotePage }) {
  const router = useRouter();
  const [notes, setNotes] = useState(initial.notes);
  const [pinned, setPinned] = useState(initial.pinned);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [target, setTarget] = useState<Note | null>(null);

  const fail = (error: unknown) => {
    toast.error((error as Error).message);
    if (error instanceof ApiError && error.status === 401) router.refresh();
  };

  // Uma gravação por vez, para a última ordem escolhida ser a que fica.
  const saving = useRef(Promise.resolve());
  const savePins = (next: Note[]) => {
    setPinned(next);
    saving.current = saving.current.then(async () => {
      try {
        await api("/api/admin/pins", "PUT", { ids: next.map((n) => n.id) });
      } catch (error) {
        fail(error);
        const page = await api<NotePage>("/api/admin/notes").catch(() => null);
        if (!page) return;
        setPinned(page.pinned);
        setNotes(page.notes);
        setCursor(page.nextCursor);
      }
    });
  };

  const pin = (note: Note) => {
    setNotes((current) => current.filter((n) => n.id !== note.id));
    savePins([...pinned, note]);
  };

  const unpin = (note: Note) => {
    // Se for mais antiga que as já carregadas, ela volta em "Ver mensagens anteriores".
    if (cursor === null || note.id >= cursor) setNotes((current) => [...current, note].sort((a, b) => b.id - a.id));
    savePins(pinned.filter((n) => n.id !== note.id));
  };

  const toggleHidden = async (note: Note) => {
    const show = (hidden: boolean) => setNotes((current) => current.map((n) => (n.id === note.id ? { ...n, hidden } : n)));
    show(!note.hidden);
    try {
      await api(`/api/admin/notes/${note.id}`, "PATCH", { hidden: !note.hidden });
    } catch (error) {
      show(note.hidden);
      fail(error);
    }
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
      const page = await api<NotePage>(`/api/admin/notes?cursor=${cursor}`);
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
      {pinned.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-headline-medium">Fixadas no topo</h2>
          <p className="text-body-regular text-text-secondary">Aparecem primeiro no mural, nesta ordem. Arraste ou use as setas. Para ocultar ou apagar uma delas, desafixe antes.</p>
          <PinnedList notes={pinned} onPreview={setPinned} onSave={savePins} onUnpin={unpin} />
        </section>
      )}
      {pinned.length > 0 && notes.length > 0 && <h2 className="text-headline-medium">Outras mensagens</h2>}
      {pinned.length + notes.length === 0 && <p className="text-body-regular text-text-secondary">Nenhuma mensagem no mural ainda.</p>}
      <ul className="flex flex-col gap-3">
        {notes.map((note) => (
          <li key={note.id} className={cx("flex flex-wrap items-start gap-3 rounded-3xl border border-border-button-default bg-background-full p-5", note.hidden && "border-dashed")}>
            <div className="min-w-0 flex-1 basis-40">
              {note.hidden && <p className="text-caption-1-semibold text-sol">Oculta: só você vê</p>}
              <p className="text-body-medium text-text-primary">{note.name}</p>
              <p className="text-body-regular break-words whitespace-pre-wrap text-text-secondary">{note.message}</p>
            </div>
            <div className="ms-auto flex gap-2">
              {!note.hidden && <Button variant="secondary" iconOnly leadingIcon={RiPushpinLine} aria-label={`Fixar a mensagem de ${note.name}`} onClick={() => pin(note)} className="size-11" />}
              <Button variant="secondary" iconOnly leadingIcon={note.hidden ? RiEyeLine : RiEyeOffLine} aria-label={`${note.hidden ? "Mostrar" : "Ocultar"} a mensagem de ${note.name}`} onClick={() => toggleHidden(note)} className="size-11" />
              <Button variant="secondary" iconOnly leadingIcon={RiDeleteBinLine} aria-label={`Apagar a mensagem de ${note.name}`} onClick={() => setTarget(note)} className="size-11" />
            </div>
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
