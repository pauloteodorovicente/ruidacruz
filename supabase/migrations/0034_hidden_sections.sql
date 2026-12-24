-- Secções da ficha que o admin escondeu (Layout da página). Vazio = todas visíveis.
alter table properties add column if not exists hidden_sections text[] not null default '{}';
