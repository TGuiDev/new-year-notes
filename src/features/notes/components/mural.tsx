"use client";

import { MotionConfig, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { RiQuillPenLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { toast } from "@/components/base/toast/toast";
import { Countdown } from "@/features/scene/components/countdown";
import { GiantYear } from "@/features/scene/components/giant-year";
import { PaperBurst } from "@/features/scene/components/paper-burst";
import { Party } from "@/features/scene/components/party";
import { Scraps } from "@/features/scene/components/scraps";
import { Sidewalk } from "@/features/scene/components/sidewalk";
import { confettiFrom } from "@/features/scene/confetti";
import { useSecondsLeft } from "@/features/scene/use-seconds-left";
import { useSmoothScroll } from "@/features/scene/use-smooth-scroll";
import { site } from "@/shared/config/site";
import { api } from "@/shared/lib/api";
import { cx } from "@/utils/cx";
import { mergeLatest } from "../merge";
import type { Note, NotePage } from "../schema";
import { ComposeModal } from "./compose-modal";
import { ReadModal } from "./read-modal";
import { TapedNote } from "./taped-note";

const REFRESH_MS = 20_000;
const PARTY_MS = 45_000;

const NOTES_PER_BURST = 5;

/** Fogos de papel saindo das margens, um a cada poucas mensagens. */
function MarginBursts({ count }: { count: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <motion.div
          key={i}
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 120, damping: 12 }}
          className={cx("absolute size-56 -translate-y-1/2 sm:size-80", i % 2 ? "-end-24 sm:-end-28" : "-start-24 sm:-start-28")}
          style={{ top: `${((i + 0.5) / count) * 100}%` }}
        >
          <PaperBurst palette={i + 3} spin className="size-full" />
        </motion.div>
      ))}
    </div>
  );
}

export function Mural({ initial }: { initial: NotePage | null }) {
  const [notes, setNotes] = useState<Note[]>(initial?.notes ?? []);
  const [pinned, setPinned] = useState<Note[]>(initial?.pinned ?? []);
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
  const shown = pinned.length + notes.length;
  useSmoothScroll();

  const refresh = useCallback(async () => {
    try {
      const latest = await api<NotePage>("/api/notes");
      setPinned(latest.pinned);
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
    toast.success("Mensagem colada no mural. Obrigado!");
  };

  const onStuck = (element: HTMLElement) => {
    setFreshId(null);
    confettiFrom(element);
  };

  const cta = (
    <Button
      leadingIcon={RiQuillPenLine}
      onClick={() => setComposing(true)}
      className="h-14 -rotate-1 rounded-none px-5 font-letreiro text-xl text-tinta shadow-adesivo-sol transition-transform hover:-translate-y-0.5 hover:rotate-0 active:translate-0.5 sm:text-2xl"
    >
      Colar minha mensagem
    </Button>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-anil">
        <div aria-hidden className="reticula absolute inset-0" />

        <header className="relative">
          <PaperBurst palette={0} spin className="absolute -end-36 -top-36 size-80 sm:-end-16 sm:-top-24 sm:size-[clamp(24rem,42vw,44rem)]" />
          <PaperBurst palette={2} spin className="absolute start-[47%] top-4 hidden size-[17vw] max-w-72 lg:block" />
          <PaperBurst palette={1} spin className="absolute -start-24 bottom-0 size-64 sm:size-96" />
          {/* Fora da área do título, para não cair sobre as letras. */}
          <div className="absolute inset-x-0 top-[40%] bottom-0 lg:start-[47%] lg:top-0">
            <Scraps count={26} seed={2027} />
          </div>

          <div className="relative mx-auto flex max-w-[90rem] flex-col gap-8 px-5 pt-12 sm:px-12 sm:pt-16 lg:px-20">
            <h1 className="font-letreiro text-[clamp(2.6rem,6.4vw,6rem)] leading-none text-creme">
              <span className="block max-w-[10ch]">Deixe uma mensagem para {site.ownerName ? `${site.ownerName} em` : "o meu"}</span>
              <span className="sr-only">{site.year}</span>
            </h1>
            <div className="flex flex-wrap items-center gap-x-10 gap-y-7">
              <div className="-rotate-2 bg-marinho px-5 py-3 shadow-adesivo-coral">
                <Countdown seconds={turned || party ? 0 : seconds} />
              </div>
              {cta}
            </div>
          </div>
          <div className="relative pt-8">
            <GiantYear year={site.year} />
          </div>
        </header>

        <main className="relative flex-1 pt-10 pb-24 sm:pt-0">
          <h2 className="sr-only">Mensagens no mural{total ? ` (${total})` : ""}</h2>
          <MarginBursts count={Math.ceil(shown / NOTES_PER_BURST)} />
          <Scraps count={16 + Math.min(shown * 4, 120)} seed={31} />
          {failed ? (
            <div className="relative mx-auto flex max-w-md flex-col items-center gap-4 px-5 py-10 text-center">
              <p className="text-headline-medium">Não foi possível carregar as mensagens.</p>
              <Button variant="secondary" onClick={retry} className="h-11 px-4">Tentar de novo</Button>
            </div>
          ) : shown === 0 ? (
            <p className="relative mx-auto max-w-lg px-5 py-12 text-center font-letreiro text-3xl leading-tight text-creme">
              O mural ainda está vazio. A primeira mensagem pode ser a sua.
            </p>
          ) : (
            <div className="relative mx-auto max-w-[100rem] px-6 sm:px-12 lg:px-20">
              <ul className="grid grid-cols-1 items-start gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {pinned.map((note) => (
                  <TapedNote key={note.id} note={note} pinned onOpen={() => setReading(note)} />
                ))}
                {notes.map((note) => (
                  <TapedNote key={note.id} note={note} fresh={note.id === freshId} onOpen={() => setReading(note)} onStuck={onStuck} />
                ))}
              </ul>
              {cursor !== null && (
                <div className="mt-16 flex justify-center">
                  <Button variant="secondary" onClick={loadMore} disabled={loadingMore} className="h-11 px-4">
                    {loadingMore ? "Carregando…" : "Ver mensagens anteriores"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </main>

        <Sidewalk>{cta}</Sidewalk>
      </div>

      {party && <Party />}
      <ComposeModal isOpen={composing} onOpenChange={setComposing} onSent={onSent} />
      <ReadModal note={reading} onClose={() => setReading(null)} />
    </MotionConfig>
  );
}
