# multi-group Design Document

> **Summary**: 다중 모임(그룹) + 4자리 PIN 인증 + 초대 링크 — game-planner v2 확장
>
> **Project**: CyberPlay
> **Date**: 2026-07-16
> **Status**: Draft
> **Planning Doc**: [game-planner.plan.md](../../01-plan/features/game-planner.plan.md) §2.2 Out of Scope 항목의 조기 착수

---

## 1. Requirements

| ID | Requirement |
|----|-------------|
| FR-11 | 닉네임 등록 시 4자리 숫자 비밀번호를 함께 입력하며, 기존 닉네임은 비밀번호가 일치해야 사용할 수 있다 |
| FR-12 | 홈 화면(`/`)에서 내가 속한 모임 리스트를 보고, 클릭하면 해당 모임 달력(`/g/[id]`)으로 이동한다 |
| FR-13 | 홈에서 새 모임을 만들 수 있다 (만든 사람은 자동 참여) |
| FR-14 | 모임 달력 화면에 홈으로 이동하는 버튼이 있다 |
| FR-15 | 모임 달력 화면에서 초대 링크(`/invite/[code]`)를 복사할 수 있다 |
| FR-16 | 초대 링크로 접속하면 (닉네임 인증 후) 자동으로 모임에 참여되고 달력으로 이동한다 |
| FR-17 | 게임 목록은 모임별로 관리된다 (games.group_id, 모임 내 이름 유니크) — migration-v3 |

## 2. Data Model 변경 (migration-v2.sql)

```
[groups] 1 ── N [group_members] N ── 1 [members(+pin_hash)]
[groups] 1 ── N [events(+group_id)]        [games]는 전체 공용 유지
```

- `groups`: id, name, invite_code(8자 무작위, unique)
- `group_members`: (group_id, member_id) PK
- `members.pin_hash`: sha256("cyberplay:{name}:{pin}") — 클라이언트에서 해시 후 저장
- `events.group_id`: not null (기존 데이터는 기본 모임 '우리 모임'으로 이전)
- 기존 멤버는 pin_hash null → 최초 로그인 시 입력한 PIN이 등록됨(claim)

## 3. Routes & Components

| Route | 역할 |
|-------|------|
| `/` | 홈 — NicknameGate(PIN 포함) → 내 모임 리스트 + 새 모임 만들기 |
| `/g/[id]` | 모임 달력 (기존 플래너 UI + 홈 버튼 + 초대 링크 버튼). 미참여자에게는 참여 확인 카드 |
| `/invite/[code]` | 초대 코드 → 모임 조회 → 참여 처리 → `/g/[id]`로 리다이렉트 |

신규: `lib/pin.ts`(해시), `features/useGroups.ts`(모임 CRUD/참여)
변경: `useMember`(PIN 검증), `useEvents`(group_id 스코프), `NicknameGate`(PIN 입력)

## 4. 보안 한계 (v2 시점)

PIN 검증은 클라이언트에서 수행되며 RLS는 여전히 전체 허용 — 친구 모임용 사칭 방지 수준.
실서비스 수준 보안이 필요해지면 Supabase Auth + RLS 정책 강화로 전환한다.
