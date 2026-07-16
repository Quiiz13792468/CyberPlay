-- CyberPlay v3 마이그레이션: 게임 목록을 모임별로 분리
-- Supabase 대시보드 > SQL Editor 에서 이 파일 전체를 실행하세요.
-- (기존 게임들은 가장 먼저 만든 모임 소속으로 이전됩니다)

alter table games add column group_id uuid references groups(id) on delete cascade;

update games
set group_id = (select id from groups order by created_at limit 1)
where group_id is null;

alter table games alter column group_id set not null;

-- 게임 이름 유니크 제약: 전체 → 모임 내 유니크로 변경
alter table games drop constraint games_name_key;
alter table games add constraint games_group_name_key unique (group_id, name);

create index games_group_idx on games (group_id);
