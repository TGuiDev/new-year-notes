"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Textarea } from "@/components/base/textarea/textarea";
import { PaperBurst } from "@/features/scene/components/paper-burst";
import { ApiError, api } from "@/shared/lib/api";
import { cx } from "@/utils/cx";
import { handOptions, paperOptions, stampOptions } from "../options";
import { HANDS, MESSAGE_MAX, NAME_MAX, PAPERS, STAMPS, type Note, type NoteInput } from "../schema";
import { Choice } from "./choice";
import { PaperNote } from "./paper";
import { StampArt } from "./stamp";

const EMPTY: NoteInput = { name: "", message: "", paper: "branco", hand: "cursiva", stamp: "taca" };

export function ComposeModal({ isOpen, onOpenChange, onSent }: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSent: (note: Note) => void;
}) {
  // O rascunho vive fora do Modal: fechar sem querer ou perder a rede não apaga o texto.
  const [draft, setDraft] = useState<NoteInput>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [sending, setSending] = useState(false);
  const trap = useRef<HTMLInputElement>(null);

  const set = <K extends keyof NoteInput>(key: K, value: NoteInput[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([field]) => field !== key)));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    const missing: Record<string, string> = {};
    if (!draft.message.trim()) missing.message = "Escreva sua mensagem.";
    if (!draft.name.trim()) missing.name = "Escreva seu nome.";
    setErrors(missing);
    setFailure("");
    if (Object.keys(missing).length) return;

    setSending(true);
    try {
      const note = await api<Note | null>("/api/notes", "POST", { ...draft, site: trap.current?.value });
      setDraft(EMPTY);
      onOpenChange(false);
      if (note) onSent(note);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.fields);
        setFailure(error.message);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="xl">
      <form onSubmit={submit} noValidate className="flex min-h-0 flex-col gap-2">
        <ModalHeader title="Colar minha mensagem" closeLabel="Fechar" />
        <ModalBody className="grid gap-6 md:grid-cols-[17rem_1fr]">
          <div aria-hidden className="relative flex items-center justify-center overflow-clip rounded-2xl bg-anil p-6 md:sticky md:top-0 md:self-stretch">
            <PaperBurst palette={0} className="absolute -end-16 -top-16 size-56" />
            <PaperBurst palette={1} className="absolute -start-14 -bottom-14 size-44" />
            <PaperNote
              note={{ ...draft, message: draft.message || "Sua mensagem aparece aqui.", name: draft.name || "Seu nome" }}
              className="max-w-64 -rotate-2"
              clamp
            />
          </div>
          <div className="flex min-w-0 flex-col gap-5">
            <Textarea
              label="Mensagem"
              value={draft.message}
              onChange={(v) => set("message", v)}
              rows={4}
              autoResize
              maxRows={8}
              maxLength={MESSAGE_MAX}
              showCount
              autoFocus
              isInvalid={!!errors.message}
              hint={errors.message}
            />
            <Input
              label="Seu nome"
              value={draft.name}
              onChange={(v) => set("name", v)}
              maxLength={NAME_MAX}
              autoComplete="name"
              isInvalid={!!errors.name}
              hint={errors.name}
            />
            <Choice
              label="O que você me deseja? A cor do papel diz"
              value={draft.paper}
              onChange={(v) => set("paper", v)}
              className="grid-cols-3"
              options={PAPERS.map((p) => ({
                value: p,
                label: paperOptions[p].wish,
                art: <span aria-hidden className={cx("h-6 w-full rounded-xs", paperOptions[p].className)} />,
              }))}
            />
            <Choice
              label="Letra"
              value={draft.hand}
              onChange={(v) => set("hand", v)}
              className="grid-cols-3"
              options={HANDS.map((h) => ({
                value: h,
                label: handOptions[h].label,
                art: <span aria-hidden className="flex h-7 items-center text-body-regular text-text-primary"><span className={handOptions[h].className}>Olá</span></span>,
              }))}
            />
            <Choice
              label="Selo"
              value={draft.stamp}
              onChange={(v) => set("stamp", v)}
              className="grid-cols-4"
              options={STAMPS.map((s) => ({ value: s, label: stampOptions[s], art: <StampArt stamp={s} className="size-8" /> }))}
            />
            <input ref={trap} type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden className="absolute size-px opacity-0" style={{ left: -9999 }} />
          </div>
        </ModalBody>
        <ModalFooter>
          <p role="alert" className="text-body-regular text-text-error-primary sm:me-auto">{failure}</p>
          <Button type="submit" aria-busy={sending || undefined} aria-disabled={sending || undefined} className="h-11 px-5 text-tinta">
            {sending ? "Colando…" : "Colar mensagem"}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
