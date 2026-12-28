import { expect, it } from "vitest";
import { mergeLatest } from "@/features/notes/merge";
import type { Note } from "@/features/notes/schema";

const notes = (...ids: number[]) => ids.map((id) => ({ id }) as Note);
const ids = (list: Note[]) => list.map((n) => n.id);

it("acrescenta novas, remove apagadas e mantém as antigas carregadas", () =>
  expect(ids(mergeLatest(notes(5, 4, 3, 2, 1), { notes: notes(6, 5, 3), nextCursor: 3, total: 5 }))).toEqual([6, 5, 3, 2, 1]));
it("esvazia quando tudo foi apagado", () =>
  expect(mergeLatest(notes(1), { notes: [], nextCursor: null, total: 0 })).toEqual([]));
