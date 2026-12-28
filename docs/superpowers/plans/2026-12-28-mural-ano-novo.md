# Mural de ano novo: plano

**Goal:** publicar o mural descrito no spec.
**Architecture:** Next.js App Router; `features/notes` e `features/admin` com rota → serviço → repositório; o mesmo SQL roda em PGlite (dev/teste) e no Postgres do Supabase.
**Tech Stack:** Next.js, Tailwind v4, BoardUI, Motion, canvas-confetti, Zod, postgres, PGlite, Vitest.
**Spec:** docs/superpowers/specs/2026-12-28-mural-ano-novo-design.md

## Review Focus
- Vários envios da mesma rede: até 10 passam, o 11º recebe 429.
- Texto só com espaços ou acima de 400: erro 400 junto ao campo.
- HTML na mensagem: aparece como texto.
- Queda de rede no envio: o texto digitado permanece.
- Cookie de admin adulterado ou vencido: 401.

- [ ] **1. Base:** projeto Next, tokens, BoardUI, env validado, migration `supabase/migrations/0001_notes.sql`.
- [ ] **2. Notas:** `createNote(db, input, ipHash)`, `listNotes(db, cursor)`, `deleteNote(db, id)`; testes com PGlite; rotas `GET/POST /api/notes`.
- [ ] **3. Admin:** `signSession`, `verifySession`, limite de login; rotas de sessão e exclusão; testes.
- [ ] **4. Interface:** cenário, contagem, varal, modal com prévia, leitura, `/admin`.
- [ ] **5. Verificação:** testes, lint, tipos, build e fluxo real no navegador em 360, 768 e 1280px.
