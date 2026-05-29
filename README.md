# 과제1 vanilla js로 todo 앱 만들기

HTML, CSS, Vanilla JavaScript만 사용해 구현한 Todo 웹 앱입니다. Todo 생성, 수정, 완료 처리, 삭제 기능과 함께 일간/주간 뷰, 상태 필터, 로컬스토리지 저장 기능을 제공합니다.

## 실행 방법

프로젝트 폴더에서 `index.html` 파일을 브라우저로 열면 바로 실행할 수 있습니다.

```bash
cd /mnt/d/kakaotech-campus-assignment1
```

파일 탐색기에서 `index.html`을 더블클릭합니다.

## 프로젝트 구조

```text
kakaotech-campus-assignment1/
├── index.html
├── style.css
├── app.js
└── README.md
```

- `index.html`: Todo 앱의 HTML 레이아웃과 주요 DOM 구조
- `style.css`: 미니멀한 UI 스타일, 반응형 스타일, 초기 진입 애니메이션
- `app.js`: Todo CRUD, 날짜/주간 뷰, 필터링, 로컬스토리지 로직
- `README.md`: 프로젝트 설명 문서

## 구현 기능

- Todo 생성
- 빈 입력값 안내 메시지 표시
- Todo 목록 렌더링
- Todo 수정
- Todo 완료 / 완료 취소
- Todo 삭제
- 완료된 Todo 시각적 구분
- 전체 / 진행 중 / 완료 상태별 필터링
- 선택 날짜 기준 일간 Todo 표시
- 이번 주 월요일부터 일요일까지 주간 뷰 표시
- 이전 주 / 다음 주 이동
- 날짜 클릭 시 해당 날짜 Todo 표시
- 날짜별 Todo 개수 표시
- 오늘 날짜 시각적 강조
- 로컬스토리지 저장 및 새로고침 후 데이터 복원
- 첫 화면 진입 시 자연스럽게 나타나는 애니메이션

## 활용 스택

- HTML5
- CSS3
- Vanilla JavaScript
- LocalStorage

## 참고사항

- 별도의 라이브러리나 프레임워크를 사용하지 않았습니다.
- Todo 데이터는 브라우저 로컬스토리지에 `dailyTodoList` 키로 저장됩니다.
- 로컬스토리지 데이터는 같은 브라우저 환경에서 유지됩니다.
- 브라우저의 사이트 데이터 또는 로컬스토리지를 삭제하면 저장된 Todo도 함께 삭제됩니다.
