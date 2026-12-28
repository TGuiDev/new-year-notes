-- Posição entre as mensagens fixadas no topo do mural. Vazio: não está fixada.
alter table notes add column if not exists pin smallint;
