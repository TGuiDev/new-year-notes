# Mural de ano novo

Uma página onde as pessoas deixam mensagens de ano novo, coladas num cartaz de papel recortado. Feita com Next.js, Tailwind v4, BoardUI, Motion e PostgreSQL.

## Rodar localmente

```bash
npm install
npm run dev
```

Não precisa configurar nada: as mensagens ficam num banco local em `.data/`. A senha local de `/admin` é `virada-local`.

Para ver a queima de fogos antes da hora, abra `/?virada`.

Em `/admin` dá para ocultar ou apagar mensagens e fixar até 12 no topo do mural, na ordem que você quiser.

## Publicar no seu servidor

O `Dockerfile` cria as tabelas sozinho quando o mural abre o banco pela primeira vez. Variáveis:

| Variável | Valor |
| --- | --- |
| `DATABASE_URL` | `postgres://usuario:senha@servidor:5432/banco` |
| `ADMIN_PASSWORD` | A senha de `/admin`, com 12 caracteres ou mais |
| `SESSION_SECRET` | 32 caracteres ou mais; gere com `openssl rand -base64 32` |

- Se o banco está na mesma rede interna e não tem SSL, acrescente `?sslmode=disable` ao fim de `DATABASE_URL`. Não faça isso pela internet: a conexão ficaria sem criptografia.
- Se a senha do banco tem símbolos como `@`, `/` ou `#`, codifique-os (`@` vira `%40`).
- Dentro do contêiner, `localhost` é o próprio contêiner. Use o nome interno do serviço do banco.

**Dokploy ou Coolify:** crie uma aplicação a partir deste repositório, branch `main`, tipo Dockerfile. Preencha as variáveis, use a porta `3000` e ative HTTPS no domínio.

**Docker direto:** crie um arquivo `.env` com as três variáveis, sem aspas, e rode:

```bash
docker build -t mural .
docker run -d --name mural --restart unless-stopped --network REDE_DO_BANCO --env-file .env -p 127.0.0.1:3000:3000 mural
```

Coloque um proxy com HTTPS na frente (Caddy, Nginx ou Traefik). O login de `/admin` só funciona com HTTPS. O proxy precisa manter o `Host` original e sobrescrever `X-Real-IP` com o IP do visitante, que é usado no limite de envios.

`/api/health` responde `ok` quando o banco está acessível.

## Publicar em outro lugar

Na [Vercel](https://vercel.com/new), use as mesmas variáveis e um PostgreSQL 10 ou mais novo com SSL. No Supabase, copie o endereço em Connect > Transaction pooler. Antes, crie as tabelas com o mesmo usuário que o mural vai usar:

```bash
psql "postgres://usuario:senha@servidor:5432/banco" -f supabase/migrations/0001_notes.sql -f supabase/migrations/0002_pins.sql -f supabase/migrations/0003_hidden.sql
```

Ao atualizar uma instalação antiga, rode o comando de novo antes de publicar. Repetir é seguro e não apaga mensagens.

## Personalizar

- Seu nome no título e o horário da virada: `src/shared/config/site.ts`
- Cores e letras: `src/styles/mural.css`
- Ícone e imagem do link compartilhado: `icon.svg`, `favicon.ico`, `apple-icon.png` e `opengraph-image.png`, em `src/app/`
- Papéis e selos: `src/features/notes/options.ts` e `src/features/notes/components/stamp.tsx`

## Verificar

```bash
npm run lint && npm run typecheck && npm test && npm run build
```
