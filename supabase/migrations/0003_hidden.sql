-- Mensagem oculta: continua no banco, mas só aparece em /admin.
alter table notes add column if not exists hidden boolean not null default false;
