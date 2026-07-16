# game-planner Planning Document

> **Summary**: 친구 모임용 공유 게임 플래너 — 각자 게임 가능한 날짜/시간을 달력에 등록하고, 게임별 필터로 함께 놀 수 있는 날을 확인하는 반응형 웹 서비스
>
> **Project**: CyberPlay
> **Version**: 0.1.0
> **Author**: jinwonpark
> **Date**: 2026-07-16
> **Status**: Draft

---

## 1. Overview

### 1.1 Purpose

친구들끼리 각자 게임할 수 있는 날짜를 하나의 공유 달력에 등록하면, 서로의 일정을 보고 함께 플레이할 수 있는 날을 쉽게 찾을 수 있게 한다.

### 1.2 Background

- 게임 약속을 잡을 때 메신저로 일일이 가능한 날을 물어보는 것이 번거로움
- 각자 달력에 "가능한 날 + 게임"만 등록해두면 교집합이 자연스럽게 보임
- 앱이 아닌 **PC/모바일 반응형 웹**으로 우선 제공
- 구글 애드센스를 통한 소액 수익화 계획

### 1.3 Related Documents

- Design: `docs/02-design/features/game-planner.design.md` (작성 예정)

---

## 2. Scope

### 2.1 In Scope (v1 — 단일 모임)

- [ ] 닉네임 기반 간편 사용자 식별 (비밀번호 없음, localStorage 저장)
- [ ] 월간 달력 뷰 (PC/모바일 반응형)
- [ ] 일정 등록: 게임 선택(필수) + 날짜(필수) + 시작~종료 시간(**선택**)
- [ ] 일정 표시 형식: `[이름] 게임이름` (+ 시간 입력 시 시간 표시)
- [ ] 달력 상단 게임 필터 (게임별로 골라보기, 전체 보기)
- [ ] 게임 목록 관리 (게임 추가 — 등록 모달에서 새 게임 추가 가능)
- [ ] 본인이 등록한 일정 수정/삭제
- [ ] 구글 애드센스 연동 슬롯 (PC/모바일 각각 배치)
- [ ] Vercel 배포

### 2.2 Out of Scope (v2 이후)

- 다중 모임(그룹) 생성 및 초대 링크 — **v1 안정화 후 확장 예정** (스키마는 확장 가능하게 설계)
- 네이티브 모바일 앱
- 실계정 로그인(구글/이메일), 알림(푸시/카톡)
- 주간/일간 뷰, 반복 일정

---

## 3. Requirements

### 3.1 Functional Requirements

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| FR-01 | 최초 방문 시 닉네임을 입력/선택하면 이후 자동 식별된다 (localStorage) | High | Pending |
| FR-02 | 월간 달력에서 모든 멤버의 일정이 `[이름] 게임이름` 형태로 표시된다 | High | Pending |
| FR-03 | 날짜를 눌러 일정을 등록할 수 있다: 게임 선택 필수, 시작/종료 시간은 선택 (미입력 시 "종일" 취급) | High | Pending |
| FR-04 | 시간을 입력한 일정은 `[이름] 게임이름 20:00~23:00` 형태로 시간이 함께 표시된다 | High | Pending |
| FR-05 | 달력 상단 필터에서 게임을 선택하면 해당 게임 일정만 표시된다 | High | Pending |
| FR-06 | 등록 모달에서 기존 게임 목록에 없는 새 게임을 추가할 수 있다 | Medium | Pending |
| FR-07 | 본인이 등록한 일정을 수정/삭제할 수 있다 | High | Pending |
| FR-08 | 게임별로 고유 색상이 부여되어 달력에서 시각적으로 구분된다 | Medium | Pending |
| FR-09 | 구글 애드센스 광고 슬롯이 표시된다 (환경변수로 퍼블리셔 ID 설정) | Medium | Pending |
| FR-10 | 같은 날 같은 게임에 등록한 멤버 수를 한눈에 알 수 있다 | Low | **v3 연기** (2026-07-16 갭 분석에서 결정) |

### 3.2 Non-Functional Requirements

| Category | Criteria | Measurement Method |
|----------|----------|-------------------|
| 반응형 | 360px(모바일)~1920px(PC)에서 레이아웃 깨짐 없음 | 브라우저 devtools 확인 |
| 성능 | 첫 로드 3초 이내 (Vercel + Supabase) | Lighthouse |
| 데이터 | 새로고침 시 다른 멤버의 최신 일정 반영 | 수동 확인 |
| 비용 | Supabase/Vercel 무료 티어 내 운영 | 대시보드 확인 |

---

## 4. Success Criteria

### 4.1 Definition of Done

- [ ] FR-01 ~ FR-09 구현 완료
- [ ] PC/모바일 양쪽에서 등록·필터·조회 동작 확인
- [ ] `npm run build` 성공, lint 에러 0
- [ ] Supabase 스키마 SQL 및 배포 가이드 문서화

### 4.2 Quality Criteria

- [ ] TypeScript strict 모드 통과
- [ ] 시간 미입력 등록 / 시간 입력 등록 모두 정상 동작
- [ ] 필터 적용 상태에서 등록/삭제해도 화면 정합성 유지

---

## 5. Risks and Mitigation

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| 닉네임 방식이라 타인 사칭/오조작 가능 | Low | Medium | 친구들끼리만 쓰는 서비스로 v1 허용, v2에서 계정 도입 검토 |
| 애드센스 승인 지연/거절 (콘텐츠 부족) | Medium | Medium | 슬롯만 먼저 구현, 승인 전까지는 비표시 처리 |
| 공개 URL로 외부인 접근 가능 | Medium | Low | v1은 URL 비공개 공유로 운영, v2 다중 모임에서 초대 코드 도입 |
| Supabase 무료 티어 한도 | Low | Low | 소규모 모임 트래픽으로 충분, 사용량 모니터링 |

---

## 6. Architecture Considerations

### 6.1 Project Level Selection

| Level | Characteristics | Selected |
|-------|-----------------|:--------:|
| Starter | 정적 사이트 | ☐ |
| **Dynamic** | 기능 기반 모듈, BaaS 연동 | ☑ |
| Enterprise | 마이크로서비스 | ☐ |

### 6.2 Key Architectural Decisions

| Decision | Options | Selected | Rationale |
|----------|---------|----------|-----------|
| Framework | Next.js / React / Vue | **Next.js 15 (App Router)** | Vercel 배포 최적, 애드센스/SEO에 유리한 SSR |
| State Management | Context / Zustand / Redux | **React state + custom hooks** | 화면이 단순해 별도 라이브러리 불필요 |
| API Client | fetch / axios / react-query | **@supabase/supabase-js** | Supabase 공식 클라이언트로 충분 |
| Form Handling | react-hook-form / native | **native (controlled)** | 폼 필드 3~4개 수준 |
| Styling | Tailwind / CSS Modules | **Tailwind CSS v4** | 반응형 구현 속도, 유지보수 용이 |
| Backend | BaaS / Custom / Serverless | **Supabase (PostgreSQL)** | 사용자 선택. 무료 티어, Vercel 궁합 |
| 배포 | Vercel | **Vercel** | Next.js 최적, 무료 티어 |

### 6.3 Clean Architecture Approach

```
Selected Level: Dynamic

src/
  app/            # Next.js App Router (page, layout)
  components/     # UI 컴포넌트 (Calendar, EventModal, GameFilter, AdSlot ...)
  features/       # 도메인 로직 훅 (useEvents, useGames, useMember)
  lib/            # supabase 클라이언트, 날짜 유틸
  types/          # DB Row / 도메인 타입
```

### 7.3 Environment Variables Needed

| Variable | Purpose | Scope | To Be Created |
|----------|---------|-------|:-------------:|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL | Client | ☐ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon 키 | Client | ☐ |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | 애드센스 퍼블리셔 ID (`ca-pub-…`), 미설정 시 광고 비표시 | Client | ☑ |
| `NEXT_PUBLIC_ADSENSE_SLOT_ID` | 애드센스 광고 단위 ID (승인 후 발급) | Client | ☐ |

---

## 8. Next Steps

1. [ ] 설계 문서 작성 (`game-planner.design.md`) — DB 스키마, 컴포넌트 구조, 화면 설계
2. [ ] Supabase 프로젝트 생성 및 스키마 적용
3. [ ] 구현 시작

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-07-16 | Initial draft | jinwonpark |
