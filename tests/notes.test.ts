import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PAGE_SIZE, createNote, deleteNote, listAllNotes, listNotes, setHidden, setPins } from "@/features/notes/service";
import { openLocalDb, type Db } from "@/shared/lib/db";

const valid = { name: "Ana", message: "Feliz 2027!", paper: "amarelo", hand: "cursiva", stamp: "roma" };
let db: Db;
beforeAll(async () => void (db = await openLocalDb()));
beforeEach(async () => void (await db.query("truncate notes, attempts")));

describe("mensagens", () => {
  it("guarda e lista da mais nova para a mais antiga", async () => {
    await createNote(db, valid, "a");
    await createNote(db, { ...valid, name: "  Beto   Lima " }, "a");
    const page = await listNotes(db);
    expect(page.notes.map((n) => n.name)).toEqual(["Beto Lima", "Ana"]);
    expect(page.total).toBe(2);
    expect(page.notes[0].createdAt).toMatch(/^\d{4}-.*Z$/);
  });

  it("mantém HTML e SQL como texto", async () => {
    const message = "<script>alert(1)</script>'; drop table notes; --";
    expect((await createNote(db, { ...valid, message }, "a")).message).toBe(message);
  });

  it.each([
    [{ message: "   \n " }, { message: "Escreva sua mensagem." }],
    [{ message: "a".repeat(401) }, { message: "Use até 400 caracteres." }],
    [{ message: "a".repeat(5000) }, { message: "Use até 400 caracteres." }],
    [{ name: "" }, { name: "Escreva seu nome." }],
    [{ name: undefined }, { name: "Escreva seu nome." }],
  ])("recusa %o", async (change, fields) => {
    await expect(createNote(db, { ...valid, ...change }, "a")).rejects.toMatchObject({ status: 400, fields });
  });

  it("recusa papel desconhecido e corpo que não é objeto", async () => {
    await expect(createNote(db, { ...valid, paper: "preto" }, "a")).rejects.toMatchObject({ status: 400 });
    await expect(createNote(db, null, "a")).rejects.toMatchObject({ status: 400 });
  });

  it("aceita 400 caracteres com acentos e emoji, e limpa caracteres de direção", async () => {
    expect((await createNote(db, { ...valid, message: "ã".repeat(398) + "🎆" }, "a")).message).toHaveLength(400);
    expect((await createNote(db, { ...valid, message: "oi\u202e!\n\n\n\nfim" }, "a")).message).toBe("oi!\n\nfim");
  });

  it("aceita 10 envios da mesma conexão, recusa o 11º e não afeta outras", async () => {
    for (let i = 0; i < 10; i++) await createNote(db, valid, "festa");
    await expect(createNote(db, valid, "festa")).rejects.toMatchObject({ status: 429 });
    await expect(createNote(db, valid, "outra")).resolves.toBeTruthy();
  });

  it("libera a conexão depois da janela", async () => {
    for (let i = 0; i < 10; i++) await createNote(db, valid, "festa");
    await db.query("update attempts set created_at = now() - interval '11 minutes'");
    await expect(createNote(db, valid, "festa")).resolves.toBeTruthy();
  });

  it("pagina sem repetir nem pular", async () => {
    for (let i = 0; i < PAGE_SIZE + 3; i++) await createNote(db, valid, `ip${i}`);
    const first = await listNotes(db);
    const second = await listNotes(db, String(first.nextCursor));
    expect(second.nextCursor).toBeNull();
    expect(new Set([...first.notes, ...second.notes].map((n) => n.id)).size).toBe(PAGE_SIZE + 3);
    await expect(listNotes(db, "9999999999")).resolves.toBeTruthy();
    await expect(listNotes(db, "x' or 1=1")).resolves.toBeTruthy();
  });

  it("apaga uma vez; depois responde 404", async () => {
    const { id } = await createNote(db, valid, "a");
    await deleteNote(db, String(id));
    await expect(deleteNote(db, String(id))).rejects.toMatchObject({ status: 404 });
    await expect(deleteNote(db, "abc")).rejects.toMatchObject({ status: 404 });
  });
});

describe("fixadas", () => {
  const add = async (count: number) => {
    const ids = [];
    for (let i = 0; i < count; i++) ids.push((await createNote(db, valid, `ip${i}`)).id);
    return ids;
  };
  const state = async () => {
    const page = await listNotes(db);
    return { pinned: page.pinned.map((n) => n.id), notes: page.notes.map((n) => n.id), total: page.total };
  };

  it("seguem a ordem escolhida e saem da lista comum", async () => {
    const [a, b, c] = await add(3);
    await setPins(db, { ids: [c, a] });
    expect(await state()).toEqual({ pinned: [c, a], notes: [b], total: 3 });
    await setPins(db, { ids: [a, b, c] });
    expect(await state()).toEqual({ pinned: [a, b, c], notes: [], total: 3 });
    await setPins(db, { ids: [] });
    expect(await state()).toEqual({ pinned: [], notes: [c, b, a], total: 3 });
  });

  it("ignoram mensagem já apagada", async () => {
    const [a, b] = await add(2);
    await deleteNote(db, String(a));
    await setPins(db, { ids: [a, b] });
    expect((await state()).pinned).toEqual([b]);
  });

  it("recusam repetidas, excesso e formato errado sem mudar nada", async () => {
    const [a] = await add(1);
    await setPins(db, { ids: [a] });
    const tooMany = Array.from({ length: 13 }, (_, i) => i + 1);
    for (const input of [{ ids: [a, a] }, { ids: tooMany }, { ids: ["1"] }, { ids: [1.5] }, {}, null]) {
      await expect(setPins(db, input)).rejects.toMatchObject({ status: 400 });
    }
    expect((await state()).pinned).toEqual([a]);
  });
});

describe("ocultas", () => {
  it("somem do mural, da contagem e do topo, e continuam no admin", async () => {
    const a = (await createNote(db, valid, "a")).id;
    const b = (await createNote(db, valid, "a")).id;
    await setPins(db, { ids: [a] });
    await setHidden(db, String(a), { hidden: true });
    expect(await listNotes(db)).toMatchObject({ pinned: [], notes: [{ id: b }], total: 1 });
    expect((await listAllNotes(db)).notes.map((n) => [n.id, n.hidden])).toEqual([[b, false], [a, true]]);

    await setPins(db, { ids: [a, b] });
    expect((await listNotes(db)).pinned.map((n) => n.id)).toEqual([b]);

    await setHidden(db, String(a), { hidden: false });
    expect((await listNotes(db)).notes.map((n) => n.id)).toEqual([a]);
  });

  it("não furam a paginação do mural", async () => {
    const ids = [];
    for (let i = 0; i < PAGE_SIZE + 2; i++) ids.push((await createNote(db, valid, `ip${i}`)).id);
    await setHidden(db, String(ids[1]), { hidden: true });
    const first = await listNotes(db);
    const second = await listNotes(db, String(first.nextCursor));
    expect(first.notes).toHaveLength(PAGE_SIZE);
    expect(second.notes.map((n) => n.id)).toEqual([ids[0]]);
  });

  it("recusam corpo inválido e mensagem inexistente", async () => {
    const { id } = await createNote(db, valid, "a");
    await expect(setHidden(db, String(id), { hidden: "sim" })).rejects.toMatchObject({ status: 400 });
    await expect(setHidden(db, String(id + 1), { hidden: true })).rejects.toMatchObject({ status: 404 });
    await expect(setHidden(db, "abc", { hidden: true })).rejects.toMatchObject({ status: 404 });
  });
});
