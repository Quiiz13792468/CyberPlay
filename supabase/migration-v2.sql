-- CyberPlay v2 마이그레이션: 다중 모임 + 4자리 비밀번호 + 초대 코드
-- Supabase 대시보드 > SQL Editor 에서 이 파일 전체를 실행하세요.
-- (기존 데이터는 '우리 모임'이라는 기본 모임으로 이전됩니다)

-- 모임
create table groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text not null unique default substr(md5(random()::text), 1, 8),
  created_at timestamptz not null default now()
);

-- 모임 참여 관계
create table group_members (
  group_id uuid not null references groups(id) on delete cascade,
  member_id uuid not null references members(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, member_id)
);

-- 멤버 비밀번호 해시 (기존 멤버는 null → 최초 로그인 시 입력한 PIN이 등록됨)
alter table members add column pin_hash text;

-- 일정에 모임 소속 추가
alter table events add column group_id uuid references groups(id) on delete cascade;

-- 기본 모임 생성 후 기존 데이터 이전
insert into groups (name) values ('우리 모임');

update events
set group_id = (select id from groups order by created_at limit 1)
where group_id is null;

insert into group_members (group_id, member_id)
select (select id from groups order by created_at limit 1), id from members;

alter table events alter column group_id set not null;

create index events_group_date_idx on events (group_id, date);

-- RLS (v2도 anon 전체 허용 — 초대 코드/URL 비공개 운영 전제)
alter table groups enable row level security;
alter table group_members enable row level security;

create policy "anon all groups" on groups for all using (true) with check (true);
create policy "anon all group_members" on group_members for all using (true) with check (true);
