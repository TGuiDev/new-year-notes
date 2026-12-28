"use client";

import confetti from "canvas-confetti";
import { MotionConfig } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { RiQuillPenLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { toast } from "@/components/base/toast/toast";
import { Countdown } from "@/features/scene/components/countdown";
import { Fireworks } from "@/features/scene/components/fireworks";
import { Sea } from "@/features/scene/components/sea";
import { Stars } from "@/features/scene/components/stars";
import { useSecondsLeft } from "@/features/scene/use-seconds-left";
import { site } from "@/shared/config/site";
import { api } from "@/shared/lib/api";
import { cx } from "@/utils/cx";
import { mergeLatest } from "../merge";
import type { Note, NotePage } from "../schema";
import { ComposeModal } from "./compose-modal";
import { HangingNote } from "./hanging-note";
import { ReadModal } from "./read-modal";
import { Wire } from "./wire";

const REFRESH_MS = 20_000;
const PARTY_MS = 45_000;

let shoot: confetti.CreateTypes | undefined;

function sparkle(element: HTMLElement) {
  // Sem worker: a política de segurança da página não permite.
  shoot ??= confetti.create(undefined, { resize: true, useWorker: false });
  const { left, top, width } = element.getBoundingClientRect();
  void shoot({
    origin: { x: (left + width / 2) / innerWidth, y: Math.max(0, top + 30) / innerHeight },
    particleCount: 70,
    spread: 110,
    startVelocity: 26,
    scalar: 0.7,
    colors: ["#ffd166", "#fbf9f4", "#f6b27d"],
    disableForReducedMotion: true,
  });
}

/** Vãos vazios que completam a última linha do varal em cada largura. */
function fillerClass(count: number, i: number) {
  const missing = (columns: number) => (columns - (count % columns)) % columns;
  return cx(
    "relative hidden h-10",
    i < missing(2) ? "sm:block" : "sm:hidden",
    i < missing(3) ? "lg:block" : "lg:hidden",
    i < missing(4) ? "2xl:block" : "2xl:hidden",
  );
}

export function Mural({ initial }: { initial: NotePage | null }) {
  const [notes, setNotes] = useState<Note[]>(initial?.notes ?? []);
  const [cursor, setCursor] = useState(initial?.nextCursor ?? null);
  const [total, setTotal] = useState(initial?.total ?? 0);
  const [failed, setFailed] = useState(!initial);
  const [loadingMore, setLoadingMore] = useState(false);
  const [composing, setComposing] = useState(false);
  const [reading, setReading] = useState<Note | null>(null);
  const [freshId, setFreshId] = useState<number | null>(null);
  const [party, setParty] = useState(false);
  const seconds = useSecondsLeft();
  const turned = seconds === 0;

  const refresh = useCallback(async () => {
    try {
      const latest = await api<NotePage>("/api/notes");
      setNotes((current) => mergeLatest(current, latest));
      setCursor((current) => (latest.nextCursor === null || current === null ? latest.nextCursor : Math.min(current, latest.nextCursor)));
      setTotal(latest.total);
      setFailed(false);
      return true;
    } catch {
      return false; // Falha passageira: mantém o que já está na tela.
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => document.visibilityState === "visible" && void refresh(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  // Queima de fogos para quem está com a página aberta na virada. "?virada" mostra uma prévia.
  useEffect(() => {
    const preview = new URLSearchParams(location.search).has("virada");
    const wait = preview ? 600 : Date.parse(site.midnight) - Date.now();
    if (wait < 0 || wait > 2 ** 31 - 1) return;
    const start = setTimeout(() => setParty(true), wait);
    const stop = setTimeout(() => setParty(false), wait + PARTY_MS);
    return () => {
      clearTimeout(start);
      clearTimeout(stop);
    };
  }, []);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const page = await api<NotePage>(`/api/notes?cursor=${cursor}`);
      setNotes((current) => [...current, ...page.notes.filter((n) => !current.some((c) => c.id === n.id))]);
      setCursor(page.nextCursor);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoadingMore(false);
    }
  };

  const retry = async () => {
    if (!(await refresh())) toast.error("O mural ainda não respondeu. Tente de novo em instantes.");
  };

  const onSent = (note: Note) => {
    setFreshId(note.id);
    setNotes((current) => [note, ...current.filter((n) => n.id !== note.id)]);
    setTotal((t) => t + 1);
    setFailed(false);
    toast.success("Sua mensagem está no varal. Obrigado!");
  };

  const cta = (
    <Button leadingIcon={RiQuillPenLine} onClick={() => setComposing(true)} className="h-12 rounded-full px-5 text-headline-medium text-tinta">
      Deixar uma mensagem
    </Button>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-dvh flex-col overflow-x-clip">
        <div className="ceu flex flex-1 flex-col">
        <Stars />
        <Fireworks party={party} />
        <header className="relative mx-auto flex w-full max-w-6xl flex-col items-start gap-8 px-5 pt-14 pb-16 sm:px-8 sm:pt-20">
          <h1 className="max-w-[19ch] font-letreiro text-[clamp(2.75rem,8.5vw,6.5rem)] leading-[1.02] text-balance text-espuma">
            Deixe uma mensagem para o {site.ownerName ? `${site.year} de ${site.ownerName}` : `meu ${site.year}`}
          </h1>
          <div className="flex w-full flex-wrap items-end justify-between gap-x-12 gap-y-8">
            <Countdown seconds={turned || party ? 0 : seconds} />
            {cta}
          </div>
        </header>

        <main className="relative flex-1 pb-24">
          <h2 className="sr-only">Mensagens no varal{total ? ` (${total})` : ""}</h2>
          {failed ? (
            <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-5 py-10 text-center">
              <p className="text-headline-medium">Não foi possível carregar as mensagens.</p>
              <Button variant="secondary" onClick={retry} className="h-11 px-4">Tentar de novo</Button>
            </div>
          ) : notes.length === 0 ? (
            <div className="relative">
              <div className="grid grid-cols-2 lg:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className={cx("relative h-10", i > 1 && "hidden lg:block")}><Wire index={i} /></div>
                ))}
              </div>
              <p className="mx-auto max-w-md px-5 py-12 text-center text-headline-medium">
                O varal ainda está vazio. A primeira mensagem pode ser a sua.
              </p>
            </div>
          ) : (
            <>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {notes.map((note, i) => (
                  <HangingNote key={note.id} note={note} index={i} fresh={note.id === freshId} onOpen={() => setReading(note)} onLanded={sparkle} />
                ))}
                {[0, 1, 2].map((i) => (
                  <li key={`vao-${i}`} aria-hidden className={fillerClass(notes.length, i)}><Wire index={notes.length + i} /></li>
                ))}
              </ul>
              {cursor !== null && (
                <div className="flex justify-center px-5">
                  <Button variant="secondary" onClick={loadMore} disabled={loadingMore} className="h-11 px-4">
                    {loadingMore ? "Carregando…" : "Ver mensagens anteriores"}
                  </Button>
                </div>
              )}
            </>
          )}
        </main>
        </div>
        <Sea />
      </div>

      <ComposeModal isOpen={composing} onOpenChange={setComposing} onSent={onSent} />
      <ReadModal note={reading} onClose={() => setReading(null)} />
    </MotionConfig>
  );
}
