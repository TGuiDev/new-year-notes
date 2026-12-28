import { expect, it } from "vitest";
import { mergeLatest } from "@/features/notes/merge";
import type { Note } from "@/features/notes/schema";

const notes = (...ids: number[]) => ids.map((id) => ({ id }) as Note);
const ids = (list: Note[]) => list.map((n) => n.id);

it("acrescenta novas, remove apagadas e mantém as antigas carregadas", () =>
  expect(ids(mergeLatest(notes(5, 4, 3, 2, 1), { pinned: [], notes: notes(6, 5, 3), nextCursor: 3, total: 5 }))).toEqual([6, 5, 3, 2, 1]));
it("esvazia quando tudo foi apagado", () =>
  expect(mergeLatest(notes(1), { pinned: [], notes: [], nextCursor: null, total: 0 })).toEqual([]));
it("tira das antigas a mensagem que acabou de ser fixada", () =>
  expect(ids(mergeLatest(notes(5, 4, 2, 1), { pinned: notes(2), notes: notes(5, 4), nextCursor: 4, total: 4 }))).toEqual([5, 4, 1]));
