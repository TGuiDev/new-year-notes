# Mural de ano novo

Uma página onde as pessoas deixam mensagens de ano novo, penduradas num varal de luzes. Feita com Next.js, Tailwind v4, BoardUI, Motion e Postgres (Supabase).

## Rodar localmente

```bash
npm install
npm run dev
```

Não precisa configurar nada: as mensagens ficam num banco local em `.data/`. A senha local de `/admin` é `virada-local`.

Para ver a queima de fogos antes da hora, abra `/?virada`.

## Publicar

1. Crie um projeto no [Supabase](https://supabase.com). No SQL Editor, rode `supabase/migrations/0001_notes.sql`.
2. Importe este repositório na [Vercel](https://vercel.com/new) e preencha as variáveis:

| Variável | Valor |
| --- | --- |
| `DATABASE_URL` | Supabase > Connect > Transaction pooler, com a senha do banco no lugar indicado |
| `ADMIN_PASSWORD` | A senha de `/admin`, com 12 caracteres ou mais |
| `SESSION_SECRET` | 32 caracteres ou mais; gere com `openssl rand -base64 32` |

Depois de publicar, `/api/health` responde `ok` quando o banco está acessível.

### Com um Postgres seu

Serve qualquer PostgreSQL 10 ou mais novo. Rode `supabase/migrations/0001_notes.sql` com o mesmo usuário que o mural vai usar:

```bash
psql "postgres://usuario:senha@servidor:5432/banco" -f supabase/migrations/0001_notes.sql
```

A conexão exige SSL fora de `localhost`. Se o banco não tem SSL e está na mesma rede interna do mural (Docker, Dokploy, Coolify), acrescente `?sslmode=disable` ao fim de `DATABASE_URL`. Não faça isso pela internet: a conexão ficaria sem criptografia.

## Personalizar

- Seu nome no título e o horário da virada: `src/shared/config/site.ts`
- Cores e letras: `src/styles/mural.css`
- Papéis e selos: `src/features/notes/options.ts` e `src/features/notes/components/stamp.tsx`

## Verificar

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

O limite de envio usa o IP informado pela hospedagem. Fora da Vercel, configure o proxy para sobrescrever `x-real-ip`.
