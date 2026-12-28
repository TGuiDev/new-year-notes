import { z } from "zod";

export const NAME_MAX = 40;
export const MESSAGE_MAX = 400;

export const PAPERS = ["branco", "amarelo", "vermelho", "verde", "azul", "rosa"] as const;
export const HANDS = ["cursiva", "bastao", "maquina"] as const;
export const STAMPS = ["taca", "estrela", "onda", "roma"] as const;

/** Caracteres de controle e de direção, que servem para bagunçar o layout. */
const HIDDEN = /[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;
const text = (max: number, empty: string) =>
  z
    .string(empty)
    .max(max * 2, `Use até ${max} caracteres.`)
    .transform((v) => v.replace(/\r\n?/g, "\n").replace(HIDDEN, "").replace(/\n{3,}/g, "\n\n").trim())
    .pipe(z.string().min(1, empty).max(max, `Use até ${max} caracteres.`));

export const noteInput = z.object({
  name: text(NAME_MAX, "Escreva seu nome.").transform((v) => v.replace(/\s+/g, " ")),
  message: text(MESSAGE_MAX, "Escreva sua mensagem."),
  paper: z.enum(PAPERS),
  hand: z.enum(HANDS),
  stamp: z.enum(STAMPS),
});

export const MAX_PINS = 12;
export const pinsInput = z.object({
  ids: z
    .array(z.int().positive().max(2_147_483_647))
    .max(MAX_PINS, `Dá para fixar até ${MAX_PINS} mensagens. Desafixe uma antes.`)
    .refine((ids) => new Set(ids).size === ids.length, "Há uma mensagem repetida na lista."),
});

export const hiddenInput = z.object({ hidden: z.boolean() });

export type NoteInput = z.infer<typeof noteInput>;
export type Paper = NoteInput["paper"];
export type Hand = NoteInput["hand"];
export type Stamp = NoteInput["stamp"];
export type Note = NoteInput & { id: number; createdAt: string; hidden: boolean };
/** `pinned` vem completo e em ordem em toda página; `notes` traz só as não fixadas. */
export type NotePage = { pinned: Note[]; notes: Note[]; nextCursor: number | null; total: number };
