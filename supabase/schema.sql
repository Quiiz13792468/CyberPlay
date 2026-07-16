-- CyberPlay 게임 플래너 스키마 (v1 — 단일 모임)
-- Supabase 대시보드 > SQL Editor 에서 이 파일 전체를 실행하세요.

-- 게임 목록
create table games (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  color text not null default '#6366f1',
  created_at timestamptz not null default now()
);

-- 멤버 (닉네임 기반, v1은 비밀번호 없음)
create table members (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

-- 일정: 시작/종료 시간은 선택 (null = 종일 가능)
create table events (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references members(id) on delete cascade,
  game_id uuid not null references games(id) on delete cascade,
  date date not null,
  start_time time,
  end_time time,
  created_at timestamptz not null default now(),
  constraint valid_time_range
    check (start_time is null or end_time is null or start_time < end_time)
);

create index events_date_idx on events (date);

-- RLS: v1은 anon 키로 전체 CRUD 허용 (친구 모임용 비공개 URL 운영 전제)
-- v2 다중 모임 도입 시 초대 코드 기반 정책으로 교체 예정
alter table games enable row level security;
alter table members enable row level security;
alter table events enable row level security;

create policy "anon all games" on games for all using (true) with check (true);
create policy "anon all members" on members for all using (true) with check (true);
create policy "anon all events" on events for all using (true) with check (true);

-- 시작용 예시 게임 (원하면 수정/삭제)
insert into games (name, color) values
  ('리그 오브 레전드', '#6366f1'),
  ('발로란트', '#ef4444'),
  ('배틀그라운드', '#f59e0b');
