-- Vídeo do YouTube por imóvel (vídeos das fichas da RE/MAX): a ficha ganha o vídeo
-- incorporado junto da visita virtual. Opcional (null = sem vídeo); só https://.
alter table properties add column if not exists video_url text;
alter table properties drop constraint if exists properties_video_url_check;
alter table properties add constraint properties_video_url_check
  check (video_url is null or video_url ~ '^https://[^[:space:]]+$');
