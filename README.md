# chat-service-web

실시간 CS 상담 및 자동 배정 시스템의 프론트엔드입니다. Next.js 14(App Router) + TypeScript + Tailwind CSS로 작성되었으며, 별도 레포인 백엔드(`chat-service`, NestJS)와 REST API / Socket.io로 연동합니다.
https://chat-service.shop → Vercel (Next.js 프론트엔드)

## 기술 스택

- Next.js 14 (App Router), TypeScript
- Tailwind CSS
- socket.io-client
- zustand (전역 상태, accessToken/refreshToken/user는 localStorage에도 동기화)
- axios (401 응답 시 `/api/auth/refresh`로 자동 갱신 후 재시도하는 인터셉터 포함)

## 실행 방법

> **⚠️ 포트 확인 필수**  
> `npm run dev` 실행 후 **터미널에 출력되는 `Local:` 주소를 반드시 확인**하세요.  
> Next.js는 3000번 포트가 사용 중이면 3001, 3002 등 **다른 포트로 자동 변경**됩니다.  
> 브라우저에서 예전에 열어둔 주소(`localhost:3000` 등)로 접속하면 API가 프론트엔드 자신에게 가 404가 날 수 있습니다. **매번 터미널 로그의 Local 주소로 접속**하세요.

### 1. 백엔드(chat-service) 먼저 실행

이 프론트엔드는 백엔드 API가 `http://localhost:3001`에서 떠 있어야 정상 동작합니다. 백엔드 레포에서 아래 중 한 가지 방법으로 먼저 실행해주세요.

```bash
# chat-service (백엔드) 레포에서
docker-compose up
# 또는
npm run start:dev
```

### 2. 프론트엔드 환경변수 설정

`.env.local`이 없으면 `npm run dev` 실행 시 `.env.local.example`을 자동으로 복사합니다.  
그래도 아래 내용이 맞는지 한 번 확인하세요.

```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

수동으로 만들려면:

```bash
cp .env.local.example .env.local
```

`NEXT_PUBLIC_API_URL`이 비어 있으면 API 요청이 백엔드가 아닌 **프론트엔드 자신**으로 가 404가 발생합니다. 앱 시작 시 콘솔에 경고가 출력됩니다.

### 3. 설치 및 실행

```bash
npm install
npm run dev
```

실행 후 터미널에 표시되는 **`Local: http://localhost:XXXX`** 주소로 접속하세요. 포트는 실행마다 달라질 수 있습니다.

## 화면 구성 및 구현 내용

### `/login` — 로그인 / 회원가입

- 탭으로 로그인 · 회원가입 전환
- 회원가입: 이메일 / 비밀번호 / 이름 + 가입 유형 라디오 버튼(고객 · 상담사, `USER` | `AGENT`만 선택 가능하도록 UI에서 제한)
- 로그인 성공 시 `accessToken` / `refreshToken` / `user`를 zustand 스토어에 저장(내부적으로 `localStorage`에도 병행 저장되어 새로고침 후에도 유지)
- 로그인한 사용자의 `role`에 따라 `USER → /customer`, `AGENT → /agent`, `ADMIN → /admin`으로 리다이렉트

### `/customer` — 고객 화면

- "상담 요청" 버튼 클릭 시 `request_consultation` 이벤트 전송
- 대기 중에는 `queued` 이벤트로 받은 순번(`position`)을 표시
- `chat_matched` 수신 시 채팅 UI로 전환: 메시지 목록(내 메시지는 우측 파란 말풍선, 상대 메시지는 좌측 회색 말풍선), 입력창, 전송 버튼
- `agent_disconnected` 수신 시 안내 메시지를 보여주고 자동으로 `request_consultation`을 재전송해 대기 상태로 복귀
- 상담이 정상 종료(`chat_ended`)되면 종료 안내와 "새 상담 요청" 버튼 표시

### `/agent` — 상담사 화면

- 온라인/오프라인 토글 스위치: 온라인으로 전환하는 순간 소켓이 연결되고, 오프라인으로 전환하면 소켓 연결이 끊어짐(소켓 연결 상태 = 온라인 상태)
- `chat_matched` 수신 시 고객과 동일한 형태의 채팅 UI 표시
- "상담 종료" 버튼 클릭 시 `end_consultation({ chatRoomId })` 전송
- `chat_ended` 수신 시 채팅 UI를 닫고 다시 배정 대기 상태로 전환

### `/admin` — 관리자 대시보드

- `ADMIN` 권한이 아닌 사용자가 접근하면 각자의 홈으로 리다이렉트
- 상단 카드 3개: 대기 인원 / 온라인 상담사 수 / 진행 중 상담 수 (`GET /api/admin/dashboard`, 5초마다 폴링)
- 상담사 목록 테이블(`GET /api/admin/agents`): 이름 / 상태 / 배정 수
- 통계 카드(`GET /api/admin/stats`): 평균 대기시간, 평균 상담시간(분/초 형태로 변환), 최근 24시간 총 상담 수
- 위 3개 API 모두 5초 간격으로 함께 갱신

### 공통

- `/customer`, `/agent`, `/admin`은 인증 가드(`AuthGuard`)로 보호되어 있으며, 미인증 상태로 접근하면 `/login`으로 리다이렉트
- 상단 네비게이션 바에 로그인된 사용자 이름 · 역할, 로그아웃 버튼 표시(로그인 전에는 표시되지 않음)
- axios 인스턴스(`src/lib/api.ts`)가 요청마다 `Authorization` 헤더를 자동으로 붙이고, 401 응답을 받으면 `/api/auth/refresh`를 호출해 토큰을 갱신한 뒤 원래 요청을 한 번 재시도함. 갱신에도 실패하면 로그인 정보를 지우고 `/login`으로 이동

## 주요 폴더 구조

```
src/
  app/
    login/page.tsx        로그인 · 회원가입
    customer/page.tsx     고객 화면
    agent/page.tsx        상담사 화면
    admin/page.tsx        관리자 대시보드
    layout.tsx            루트 레이아웃 + 네비게이션 바
    page.tsx              역할에 따른 리다이렉트
  components/
    Navbar.tsx             상단 네비게이션 바
    AuthGuard.tsx           역할 기반 접근 제어
    ChatWindow.tsx          고객/상담사 공용 채팅 UI
    StatCard.tsx            관리자 대시보드 통계 카드
  hooks/
    useSocket.ts            enabled 상태에 따라 소켓 연결을 관리하는 훅
  lib/
    api.ts                  axios 인스턴스 + 401 refresh 인터셉터
    authApi.ts               signup/login/logout API 함수
    socket.ts                socket.io-client 생성 유틸
    utils.ts                 role 라벨/홈 경로, 시간 포맷 등 유틸
  store/
    authStore.ts             zustand 인증 스토어(localStorage persist)
  types/
    index.ts                 공용 타입 정의
```

## 확인된 사항

- `npm run lint`, `npm run build` 모두 통과 (타입 에러 없음)
- 백엔드 없이 각 라우트(`/`, `/login`, `/customer`, `/agent`, `/admin`)가 200 응답으로 정상 렌더링되는 것을 확인
- 실제 상담 요청 → 배정 → 채팅 → 종료의 전체 플로우는 백엔드(`chat-service`)를 함께 띄운 상태에서 브라우저로 직접 확인이 필요합니다.
