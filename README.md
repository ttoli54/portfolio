# 나의 포트폴리오

HTML, CSS, JavaScript로 만든 과제용 학습 포트폴리오 웹페이지입니다.

## 프로젝트 목적

시맨틱 HTML, CSS Flexbox/Grid, DOM 이벤트, 비동기 API 호출을 직접 구현하며 웹의 기본 동작 흐름을 익혔습니다.

## 링크

- GitHub 저장소: https://github.com/ttoli54/portfolio
- GitHub Pages: https://ttoli54.github.io/portfolio/

## 사용 기술

- HTML5 시맨틱 태그
- CSS3 변수, Flexbox, Grid, 반응형 미디어 쿼리
- 순수 JavaScript ES6+
- GitHub REST API
- GitHub Pages

## 주요 기능

- Hero, About, Skills, Projects, Contact, Footer 섹션
- 모바일 햄버거 메뉴와 부드러운 앵커 스크롤
- 다크 모드와 LocalStorage 상태 유지
- 60px 스크롤 시 헤더 스타일 변경
- 300px 스크롤 시 맨 위로 버튼 표시
- Intersection Observer를 이용한 섹션 등장 애니메이션(threshold 0.2)
- 이름·이메일·메시지 필수값 및 이메일 형식 검사
- GitHub API 프로젝트 목록의 로딩·성공·에러·빈 상태 처리

## 폴더 구조

~~~text
portfolio/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── images/
│   └── learning-avatar.svg
├── screenshots/
│   ├── desktop-dark.png
│   └── mobile-dark.png
└── README.md
~~~

## 구현 설명

### HTML

header, nav, main, section, article, footer를 사용해 콘텐츠의 의미와 구조를 분리했습니다. 폼의 모든 입력 요소는 label의 for와 입력 요소의 id를 연결했습니다.

### CSS

:root의 CSS 변수로 색상과 간격을 관리하고, [data-theme="dark"]에서 다크 모드 값을 재정의했습니다. 네비게이션은 Flexbox, 프로젝트 카드는 repeat(auto-fit, minmax(...)) Grid를 사용했습니다. 모바일을 기본으로 작성하고 768px, 1024px에서 레이아웃을 확장했습니다.

### JavaScript

HTML에는 동작을 직접 쓰지 않고 addEventListener로 JavaScript에서 이벤트를 관리했습니다. 이렇게 하면 HTML 구조와 동작이 분리되어 유지보수하기 쉽습니다. querySelector, classList.toggle, textContent, innerHTML, map, 구조분해 할당을 사용했습니다.

### 상태 흐름 예시

1. 메뉴 버튼 클릭 → active 상태 변경 → 모바일 메뉴 표시
2. GitHub API 요청 → 로딩/성공/에러 상태 변경 → 프로젝트 카드 갱신
3. 폼 입력 및 제출 → 유효성 상태 변경 → 오류 또는 성공 메시지 표시
4. 다크 모드 클릭 → LocalStorage에 테마 저장 → 전체 화면 스타일 변경

## 테스트 체크리스트

- [x] 데스크톱 레이아웃 확인
- [x] 모바일 레이아웃과 메뉴 버튼 확인
- [x] 다크 모드와 새로고침 유지 확인
- [x] GitHub API 프로젝트 목록 확인
- [x] 폼 빈 값·이메일 형식 검증 확인
- [x] GitHub Pages 배포 확인

## 스크린샷

### 데스크톱 · 다크 모드

![데스크톱 다크 모드](screenshots/desktop-dark.png)

### 모바일 · 다크 모드

![모바일 다크 모드](screenshots/mobile-dark.png)

## 배운 점

사용자 이벤트가 상태를 바꾸고, 그 상태가 DOM 업데이트로 이어지는 흐름을 직접 구현했습니다. 이 경험은 이후 React에서 상태와 렌더링을 이해하는 기초가 됩니다.
