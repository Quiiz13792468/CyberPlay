# game-planner Design Document

> ⚠️ **일부 v2로 대체됨** (2026-07-16): 루트(`/`)는 홈(모임 리스트)이 되었고 플래너는 `/g/[id]`로 이동,
> NicknameGate에 4자리 PIN 추가, events에 group_id 추가 — [multi-group.design.md](./multi-group.design.md) 참조.
> §5.1 화면 배치도 이후 사용자 요청으로 변경됨 (상세 패널 PC 우측 배치, 달력 칩 시간 미표시).

> **Summary**: 공유 게임 플래너의 DB 스키마, 컴포넌트 구조, 화면/데이터 흐름 설계
>
> **Project**: CyberPlay
> **Version**: 0.1.0
> **Author**: jinwonpark
> **Date**: 2026-07-16
> **Status**: Draft
> **Planning Doc**: [game-planner.plan.md](../../01-plan/features/game-planner.plan.md)

---

## 1. Overview

### 1.1 Design Goals

- 새로고침만으로 친구들의 최신 일정이 보이는 단순하고 빠른 공유 달력
- 시간 입력이 **선택**인 유연한 일정 등록 (미입력 = 종일 가능)
- 모바일 우선 반응형 (달력 셀이 좁아도 일정 식별 가능)
- v2 다중 모임 확장을 고려한 스키마 (v1은 단일 모임으로 동작)

### 1.2 Design Principles

- 서버 API를 직접 만들지 않고 Supabase 클라이언트로 CRUD (Dynamic/BaaS)
- 도메인 로직은 `features/` 훅에 모으고 컴포넌트는 표시만 담당
- 광고(AdSense)는 독립 컴포넌트로 격리 — 미설정 시 렌더링 안 함

---

## 2. Architecture

### 2.1 Component Diagram

```
Browser (Next.js Client Components)
   │
   ├─ localStorage ─── 닉네임(member) 저장
   │
   └─ @supabase/supabase-js (anon key)
          │
          ▼
   Supabase (PostgreSQL + RLS)
      ├─ members
      ├─ games
      └─ events
```

### 2.2 Data Flow

```
페이지 로드 → useMember(localStorage) → 닉네임 없으면 NicknameGate
           → useGames / useEvents(월 범위 fetch) → Calendar 렌더
날짜 클릭  → EventModal(게임 선택 + 시간 옵션) → insert → 목록 갱신
필터 클릭  → 클라이언트 상태로 events 필터링 (재요청 없음)
```

---

## 3. Data Model

### 3.1 Database Schema (Supabase SQL)

```sql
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

-- 일정: 시작/종료 시간은 nullable (미입력 = 종일)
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

-- RLS: v1은 anon 키로 전체 CRUD 허용 (친구 모임용 비공개 URL 운영)
alter table games enable row level security;
alter table members enable row level security;
alter table events enable row level security;

create policy "anon all games" on games for all using (true) with check (true);
create policy "anon all members" on members for all using (true) with check (true);
create policy "anon all events" on events for all using (true) with check (true);
```

> v2 다중 모임 확장 시: `groups` 테이블 추가 후 세 테이블에 `group_id` 컬럼을 추가하고
> RLS를 초대 코드 기반으로 교체한다. v1 데이터는 기본 그룹으로 마이그레이션.

### 3.2 Entity Relationships

```
[members] 1 ──── N [events] N ──── 1 [games]
```

### 3.3 TypeScript Types (`src/types/planner.ts`)

```typescript
interface Game {
  id: string;
  name: string;
  color: string;
}

interface Member {
  id: string;
  name: string;
}

interface GameEvent {
  id: string;
  member_id: string;
  game_id: string;
  date: string;          // 'YYYY-MM-DD'
  start_time: string | null;  // 'HH:MM:SS' | null
  end_time: string | null;
  member: Member;        // join
  game: Game;            // join
}
```

---

## 4. API Specification (Supabase Client)

별도 REST API 없음. Supabase 클라이언트 쿼리로 대체:

| 동작 | 쿼리 | 비고 |
|------|------|------|
| 월 일정 조회 | `from('events').select('*, member:members(*), game:games(*)').gte('date', 월초).lte('date', 월말)` | 달 이동 시 재조회 |
| 일정 등록 | `from('events').insert({member_id, game_id, date, start_time?, end_time?})` | 시간 null 허용 |
| 일정 수정/삭제 | `update / delete ... eq('id')` | 본인 것만 UI에서 허용 |
| 게임 목록/추가 | `from('games').select()` / `insert({name})` | 색상은 팔레트에서 자동 배정 |
| 멤버 등록/조회 | `from('members').upsert({name})` | 닉네임 중복 시 기존 멤버 재사용 |

---

## 5. UI/UX Design

### 5.1 Screen Layout

```
PC (≥768px)                          Mobile (<768px)
┌──────────────────────────────┐    ┌──────────────────┐
│ 🎮 CyberPlay   [내 닉네임 ▾] │    │ 🎮 CyberPlay  👤 │
├──────────────────────────────┤    ├──────────────────┤
│ [전체] [롤] [발로란트] [+…] │    │ [전체][롤][발로]…│ ← 가로 스크롤 칩
├──────────────────────────────┤    ├──────────────────┤
│    ◀  2026년 7월  ▶  [오늘] │    │  ◀ 2026.7 ▶ 오늘 │
│ ┌──┬──┬──┬──┬──┬──┬──┐      │    │ ┌─┬─┬─┬─┬─┬─┬─┐  │
│ │일│월│화│수│목│금│토│      │    │ │일…          │  │
│ ├──┼──┼──┼──┼──┼──┼──┤      │    │ ├─ 셀: 색점+수 ┤  │
│ │  │[진원] 롤 20~23│ │      │    │ │ ●2 ●1       │  │
│ │  │[철수] 롤      │ │      │    │ └─────────────┘  │
│ └──┴──┴──┴──┴──┴──┴──┘      │    │ ── 선택한 날짜 ──│
│ ┌─────── 광고 슬롯 ───────┐ │    │ [진원] 롤 20~23  │
│ └─────────────────────────┘ │    │ [철수] 롤 (종일) │
└──────────────────────────────┘    │ [+ 일정 등록]    │
                                    │ ┌── 광고 슬롯 ──┐│
                                    └──────────────────┘
```

- **PC**: 달력 셀 안에 `[이름] 게임이름 (시간)` 칩을 직접 표시
- **모바일**: 셀에는 게임 색상 점 + 개수만, 날짜 탭 → 하단에 상세 목록 표시

### 5.2 User Flow

```
최초 방문 → 닉네임 입력(NicknameGate) → 달력
달력에서 날짜 클릭/탭 → EventModal
  ├─ 게임 선택 (드롭다운 + "새 게임 추가")
  ├─ 시간 토글: [종일 가능] ↔ [시간 지정 → 시작/종료 입력]
  └─ 등록 → 달력에 즉시 반영
자기 일정 클릭 → EventModal(수정/삭제 모드)
상단 필터 칩 → 해당 게임만 표시
```

### 5.3 Component List

| Component | Location | Responsibility |
|-----------|----------|----------------|
| `PlannerPage` | `src/app/page.tsx` | 전체 조립, 필터/선택 날짜 상태 |
| `NicknameGate` | `src/components/` | 닉네임 입력/멤버 upsert |
| `GameFilter` | `src/components/` | 게임 필터 칩 (전체/게임별) |
| `Calendar` | `src/components/` | 월 그리드, 달 이동, 반응형 |
| `EventChip` | `src/components/` | `[이름] 게임이름 (시간)` 칩 |
| `DayDetail` | `src/components/` | 모바일용 선택 날짜 상세 목록 |
| `EventModal` | `src/components/` | 등록/수정/삭제 폼 (시간 옵션) |
| `AdSlot` | `src/components/` | AdSense 광고 (ID 없으면 null) |
| `useMember` | `src/features/` | localStorage + members upsert |
| `useGames` | `src/features/` | 게임 목록 조회/추가 |
| `useEvents` | `src/features/` | 월 일정 CRUD |
| `supabase` | `src/lib/supabase.ts` | 클라이언트 싱글턴 |
| `dates` | `src/lib/dates.ts` | 월 그리드 계산, 포맷 |

---

## 6. Error Handling

| 상황 | 처리 |
|------|------|
| Supabase 환경변수 미설정 | 안내 화면 표시 ("설정 필요" + 가이드 링크) |
| insert/update/delete 실패 | 토스트 메시지, 폼 상태 유지 |
| 시작시간 ≥ 종료시간 | 폼 검증으로 등록 차단 (DB check와 이중) |
| 닉네임 공백/과다 길이 | 폼 검증 (1~12자) |

---

## 7. Security Considerations

- [x] XSS: React 기본 이스케이프, dangerouslySetInnerHTML 미사용 (AdSense 스크립트 제외)
- [x] anon 키는 공개 전제 (Supabase 설계상 정상), RLS 활성화
- [ ] v1 한계: 전체 공개 CRUD — 비공개 URL 운영으로 완화, v2에서 초대 코드 + 정책 강화
- [x] HTTPS: Vercel 기본 제공

---

## 8. Test Plan

수동 시나리오 검증 (v1, 테스트 프레임워크 미도입):

- [ ] 시간 **없이** 등록 → "종일"로 표시
- [ ] 시간 **입력** 등록 → `20:00~23:00` 표시
- [ ] 필터 선택 시 해당 게임만 표시, 등록/삭제 후에도 유지
- [ ] 다른 브라우저(다른 닉네임)에서 등록한 일정이 새로고침 후 보임
- [ ] 남의 일정은 수정/삭제 버튼 미노출
- [ ] 360px 모바일 뷰포트에서 조작 가능
- [ ] `npm run build` 성공

---

## 9. Implementation Guide

### 9.1 File Structure

```
src/
├── app/
│   ├── layout.tsx        # 메타데이터, AdSense 스크립트, 폰트
│   ├── page.tsx          # PlannerPage
│   └── globals.css
├── components/
│   ├── NicknameGate.tsx
│   ├── GameFilter.tsx
│   ├── Calendar.tsx
│   ├── EventChip.tsx
│   ├── DayDetail.tsx
│   ├── EventModal.tsx
│   └── AdSlot.tsx
├── features/
│   ├── useMember.ts
│   ├── useGames.ts
│   └── useEvents.ts
├── lib/
│   ├── supabase.ts
│   └── dates.ts
└── types/
    └── planner.ts
supabase/
└── schema.sql            # §3.1 스키마 (Supabase SQL Editor에서 실행)
```

### 9.2 Implementation Order

1. [ ] Next.js + Tailwind 프로젝트 스캐폴딩
2. [ ] `supabase/schema.sql` 작성, 타입/lib 구현
3. [ ] useMember + NicknameGate (닉네임 흐름)
4. [ ] Calendar + dates 유틸 (월 그리드)
5. [ ] useGames/useEvents + EventModal (등록 — 시간 옵션 포함)
6. [ ] GameFilter + EventChip + DayDetail (표시/필터)
7. [ ] AdSlot + layout 메타데이터
8. [ ] 빌드 검증 및 배포 가이드 문서화

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-07-16 | Initial draft | jinwonpark |
