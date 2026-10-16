# 🎮 CyberPlay — 게임 약속 플래너

친구들과 각자 게임 가능한 날짜를 공유 달력에 등록하고, 함께 플레이할 수 있는 날을 한눈에 확인하는 웹 서비스입니다. PC/모바일 반응형 웹으로 동작합니다.

## 주요 기능

- **공유 달력**: 날짜 칸에 게임별 인원 표시, 2명 이상 겹치는 날은 형광 배지
- **겹치는 시간 계산**: 같은 날 같은 게임을 올린 멤버들이 다 같이 가능한 시간대를 보여줌
- **같이 하는 날 목록**: 이번 달 2명 이상 모이는 날을 한눈에
- **"나도" 한 번에 합류**: 친구 일정과 같은 게임·시간으로 바로 등록
- **빠른 등록**: 게임 칩 → 시간 프리셋(종일/오후/저녁/밤/직접) → 같은 주 여러 날 한 번에
- **게임 필터**: 상단 탭으로 특정 게임 일정만 골라보기
- **초대**: 모바일은 공유 시트, PC는 링크 복사. 홈에서 초대 링크/코드 붙여넣기로 참여
- **닉네임 방식**: 회원가입 없이 닉네임만 입력하면 시작
- **구글 애드센스**: 환경변수 설정 시 광고 표시

## 시작하기

### 1. Supabase 프로젝트 만들기

1. [supabase.com](https://supabase.com)에서 무료 프로젝트 생성
2. 대시보드 → **SQL Editor**에서 다음 파일들을 **순서대로** 실행:
   `supabase/schema.sql` → `supabase/migration-v2.sql` → `supabase/migration-v3.sql`
3. 대시보드 → **Settings → API**에서 `Project URL`과 `anon public` 키 복사

### 2. 환경변수 설정

```bash
cp .env.local.example .env.local
```

`.env.local`에 복사한 값을 입력:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### 3. 실행

```bash
npm install
npm run dev
```

http://localhost:3000 접속.

## 배포 (Vercel)

1. GitHub에 저장소 푸시
2. [vercel.com](https://vercel.com)에서 저장소 import
3. Environment Variables에 `.env.local`과 같은 값 등록
4. Deploy — 발급된 URL을 친구들에게 공유

## 구글 애드센스 연동

1. [AdSense](https://adsense.google.com)에서 사이트 등록 및 승인 (배포된 도메인 필요)
2. 광고 단위 생성 후 환경변수 추가:

```
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXXXXXXXX
NEXT_PUBLIC_ADSENSE_SLOT_ID=XXXXXXXXXX
```

환경변수가 비어 있으면 광고 영역이 렌더링되지 않으므로, 승인 전에도 서비스는 정상 동작합니다.

## 기술 스택

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 (디자인 토큰은 `src/app/globals.css`, 다크 모드는 시스템 설정 따름)
- [@animateicons/react](https://animateicons.in) 애니메이션 아이콘, Pretendard 폰트
- Supabase (PostgreSQL)
- Vercel 배포

## 프로젝트 구조

```
src/
├── app/          # 페이지, 레이아웃
├── components/   # UI 컴포넌트 (Calendar, EventModal, GameFilter ...)
├── features/     # 도메인 훅 (useMember, useGames, useEvents)
├── lib/          # supabase 클라이언트, 날짜 유틸
└── types/        # 도메인 타입
supabase/
└── schema.sql    # DB 스키마 (Supabase SQL Editor에서 실행)
docs/             # PDCA 계획/설계 문서
```

## 로드맵 (v2)

- 다중 모임(그룹) + 초대 코드
- 실계정 로그인 (구글)
- 알림 (같은 날 같은 게임 등록 시)
