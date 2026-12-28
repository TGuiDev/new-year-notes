create table if not exists notes (
  id integer generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 40),
  message text not null check (char_length(message) between 1 and 400),
  paper text not null check (paper in ('branco', 'amarelo', 'vermelho', 'verde', 'azul', 'rosa')),
  hand text not null check (hand in ('cursiva', 'bastao', 'maquina')),
  stamp text not null check (stamp in ('taca', 'estrela', 'onda', 'roma')),
  created_at timestamptz not null default now()
);

-- Tentativas recentes, para limitar envios e logins. Guarda só um HMAC do IP.
create table if not exists attempts (
  id integer generated always as identity primary key,
  kind text not null,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists attempts_lookup on attempts (kind, ip_hash, created_at);

-- Sem políticas: a API pública do Supabase não lê nem escreve. Só o servidor acessa.
alter table notes enable row level security;
alter table attempts enable row level security;
