import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PAGE_SIZE, createNote, deleteNote, listNotes } from "@/features/notes/service";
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
