-- CyberPlay v4 마이그레이션: 프로필 사진 + 모임 채팅(글, 사진)
-- Supabase 대시보드 > SQL Editor 에서 이 파일 전체를 실행하세요.

-- 프로필 사진: Storage `avatars` 버킷의 공개 URL
alter table members add column avatar_url text;

-- 채팅 메시지. 글이나 사진 중 하나는 있어야 한다.
create table messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups(id) on delete cascade,
  member_id uuid not null references members(id) on delete cascade,
  body text not null default '' check (char_length(body) <= 1000),
  image_url text,
  created_at timestamptz not null default now(),
  check (char_length(body) > 0 or image_url is not null)
);

create index messages_group_created_idx on messages (group_id, created_at desc);

-- RLS를 켜고 정책을 하나도 만들지 않는다.
-- anon 키로는 테이블을 직접 읽거나 쓸 수 없고, 아래 함수로만 접근한다(다른 테이블처럼
-- 전체 열람이 되면 모든 모임의 대화가 노출되기 때문).
alter table messages enable row level security;

-- 모임 멤버만 최신순으로 읽는다. p_before로 이전 대화를 더 불러올 수 있다.
create function chat_list(
  p_group_id uuid,
  p_member_id uuid,
  p_before timestamptz default null,
  p_limit int default 50
)
returns table (
  id uuid,
  member_id uuid,
  name text,
  avatar_url text,
  body text,
  image_url text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select m.id, m.member_id, mem.name, mem.avatar_url, m.body, m.image_url, m.created_at
  from messages m
  join members mem on mem.id = m.member_id
  where m.group_id = p_group_id
    and exists (
      select 1 from group_members gm
      where gm.group_id = p_group_id and gm.member_id = p_member_id
    )
    and (p_before is null or m.created_at < p_before)
  order by m.created_at desc
  limit least(greatest(p_limit, 1), 100);
$$;

-- 모임 멤버만 보낼 수 있다.
create function chat_send(
  p_group_id uuid,
  p_member_id uuid,
  p_body text,
  p_image_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id uuid;
begin
  if not exists (
    select 1 from group_members gm
    where gm.group_id = p_group_id and gm.member_id = p_member_id
  ) then
    raise exception 'not a member of this group';
  end if;

  insert into messages (group_id, member_id, body, image_url)
  values (p_group_id, p_member_id, coalesce(trim(p_body), ''), p_image_url)
  returning id into new_id;

  return new_id;
end;
$$;

revoke all on function chat_list(uuid, uuid, timestamptz, int) from public;
revoke all on function chat_send(uuid, uuid, text, text) from public;
grant execute on function chat_list(uuid, uuid, timestamptz, int) to anon, authenticated;
grant execute on function chat_send(uuid, uuid, text, text) to anon, authenticated;

-- 사진 버킷(공개 읽기). 올릴 수 있는 크기와 형식을 서버에서도 제한한다.
-- avatars: 128px 정사각 썸네일이라 100KB면 넉넉하다. chat: 긴 변 1280px로 줄인 사진 1MB 이하.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 102400, array['image/webp', 'image/jpeg', 'image/png']),
  ('chat', 'chat', true, 1048576, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- 업로드만 허용한다. 목록 조회, 수정, 삭제 정책은 두지 않는다(공개 URL로는 읽힌다).
create policy "anon upload avatars" on storage.objects
  for insert to anon with check (bucket_id = 'avatars');
create policy "anon upload chat" on storage.objects
  for insert to anon with check (bucket_id = 'chat');
