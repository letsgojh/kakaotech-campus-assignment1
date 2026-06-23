# Todo Frontend

Next.js App Router 기반 Todo 프론트엔드입니다.

## Features

- `/todos`에서 Todo 목록 조회
- `/todos/new`에서 Todo 생성
- `/todos/[todoId]`에서 Todo 수정
- 목록 화면에서 Todo 삭제
- 완료된 Todo는 취소선과 완료 상태로 표시
- `loading.tsx`를 통한 로딩 화면 제공
- `error.tsx`를 통한 에러 화면 제공
- Server Component에서 Todo 데이터 조회
- Server Action에서 생성, 수정, 삭제 처리
- API Route에서 FastAPI backend와 통신
- `BACKEND_API_URL` 환경변수로 backend URL 관리

## Environment Variables

`.env.local`

```env
BACKEND_API_URL=http://127.0.0.1:8000
```

## Run

Backend를 먼저 실행한 뒤 frontend를 실행합니다.

```bash
npm install
npm run dev
```

브라우저에서 접속합니다.

```text
http://localhost:3000/todos
```

## Structure

- `app/api/todos/route.ts`: Todo 목록 조회/생성 API Route
- `app/api/todos/[todoId]/route.ts`: Todo 단건 조회/수정/삭제 API Route
- `app/todos/actions.ts`: Server Actions
- `app/todos/page.tsx`: Todo 목록 페이지
- `app/todos/new/page.tsx`: Todo 생성 페이지
- `app/todos/[todoId]/page.tsx`: Todo 수정 페이지
- `app/todos/error.tsx`: 에러 화면
- `app/todos/loading.tsx`: 로딩 화면

## Check

```bash
npx tsc --noEmit
```
