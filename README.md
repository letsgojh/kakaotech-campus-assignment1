# 과제2 React로 todo 앱 마이그레이션 하기

Vanilla JS로 구현한 1차 Todo 앱을 React 기반으로 마이그레이션한 프로젝트입니다.

## 실행 방법

```bash
npm install
npm run dev
```

개발 서버가 실행되면 브라우저에서 아래 주소로 접속합니다.

```text
http://localhost:5173/
```

프로덕션 빌드는 아래 명령으로 확인할 수 있습니다.

```bash
npm run build
```

린트 검사는 아래 명령으로 실행합니다.

```bash
npm run lint
```

## 디렉토리 구조

```text
assignment-2/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   ├── main.jsx
│   └── assets/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── eslint.config.js
└── README.md
```

## 구현 기능

- Todo 생성, 조회, 수정, 완료 처리, 삭제
- 빈 입력값 제출 시 안내 메시지 표시
- 완료된 Todo 취소선 표시
- `prompt()` 대신 Todo 항목 안에서 인라인 수정 입력창 제공
- 전체 / 진행 중 / 완료 상태별 필터링
- 선택된 필터 탭 시각적 구분
- 오늘 날짜 표시 및 주간 날짜 목록 표시
- 이전 주 / 다음 주 이동
- 날짜 선택 시 해당 날짜의 Todo만 표시
- 각 날짜별 Todo 개수 표시
- 오늘 날짜 시각적 강조
- Todo 변경 사항 로컬스토리지 자동 저장
- 새로고침 후 로컬스토리지 데이터 복원
- 선택한 주차 상태 로컬스토리지 저장 및 복원

## 활용 스택

- React
- Vite
- JavaScript
- Tailwind CSS v4
- CSS
- LocalStorage

## 참고사항

- 1차 과제의 Vanilla JS 구조와 스타일을 최대한 유지하면서 React 상태 기반 렌더링으로 변경했습니다.
- Todo 데이터는 `dailyTodoList` 키로 로컬스토리지에 JSON 형태로 저장됩니다.
- 주간 뷰의 시작 날짜는 `dailyTodoWeekStart` 키로 로컬스토리지에 저장됩니다.