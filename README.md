# 학습 포트폴리오

HTML, CSS, JavaScript로 만든 과제용 학습 포트폴리오 웹페이지입니다. 육아로 잠시 멈추었던 배움을 다시 시작하며, 배운 내용을 직접 화면으로 구현하고 기록했습니다.

## 프로젝트 목적

시맨틱 HTML, CSS Flexbox/Grid, DOM 이벤트, 비동기 API 호출을 직접 구현하며 웹의 기본 동작 흐름을 익혔습니다.

## 제출 링크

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
- GitHub 프로젝트 언어별 필터링(`filter()` 활용)
- Hero 타이핑 효과
- 시스템 다크 모드 감지(`prefers-color-scheme`) 및 수동 테마 우선 처리
- Formspree endpoint 연결을 통한 실제 문의 전송

## 폴더 구조

~~~text
portfolio/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── images/
│   └── profile-photo-final.png
├── screenshots/
│   ├── desktop-current.png
│   ├── mobile-current.png
│   ├── desktop-dark.png
│   └── mobile-dark.png
└── README.md
~~~

## 구현 설명

### HTML

header, nav, main, section, article, footer를 사용해 콘텐츠의 의미와 구조를 분리했습니다. 각 태그는 시각적 모양보다 콘텐츠의 역할과 접근성을 기준으로 선택했으며, 스크린 리더가 페이지 구조를 이해할 수 있도록 했습니다. 폼의 모든 입력 요소는 label의 for와 입력 요소의 id를 연결했습니다.

### CSS

:root의 CSS 변수로 색상, 간격, 그림자, 둥근 모서리 같은 공통 값을 재사용하고, [data-theme="dark"]에서 다크 모드 값을 재정의했습니다. 네비게이션은 한 방향 정렬이 적합해 Flexbox를 사용했고, 프로젝트 카드는 행과 열을 함께 반응형으로 배치해야 해 repeat(auto-fit, minmax(...)) Grid를 사용했습니다. 모바일을 기본으로 작성한 뒤 768px에서 소개·문의 영역을 2열로 확장하고, 1024px에서 Hero와 기술 카드를 데스크톱 구조로 확장했습니다. 기본 CSS가 작고 단순해 모바일에서 먼저 빠르게 렌더링되고, 큰 화면에서 필요한 스타일만 추가되는 방식입니다.

### JavaScript

HTML에는 동작을 직접 쓰지 않고 addEventListener로 JavaScript에서 이벤트를 관리했습니다. 메뉴·테마처럼 단일 요소는 직접 연결하고, 언어 필터처럼 버튼이 동적으로 늘어나는 영역은 부모인 `projectFilters`에서 클릭을 한 번만 받는 이벤트 위임을 사용했습니다. 공통 부모에서 `event.target.closest('[data-language]')`를 확인하므로 버튼마다 리스너를 반복해서 만들 필요가 없습니다.

화면 상태는 `STATE` 객체의 `theme`, `repositories`, `selectedLanguage`, `typing`으로 중앙화했습니다. 사용자 이벤트가 `STATE`를 변경하면 `applyTheme`, `renderProjects`, `renderLanguageFilters`가 관련 DOM을 다시 그립니다. 이 구조로 현재 선택 언어와 API 데이터가 어디에 저장되고 언제 화면에 반영되는지 추적할 수 있습니다. querySelector, classList.toggle, textContent, innerHTML, map, filter, 구조분해 할당을 사용했습니다.

### 상태 흐름 예시

1. 메뉴 버튼 클릭 → active 상태 변경 → 모바일 메뉴 표시
2. GitHub API 요청 → 로딩/성공/빈 목록/HTTP·네트워크 오류 상태 변경 → 프로젝트 카드 또는 재시도 메시지 갱신
3. 폼 입력 → 해당 필드만 재검증 → 필드 옆 오류 메시지 갱신
4. 폼 제출 → 전체 필수값·이메일 검증 → Formspree 전송 중/성공/실패 메시지 표시
5. 다크 모드 클릭 → LocalStorage에 테마 저장 → 전체 화면 스타일 변경
6. 언어 필터 클릭 → 이벤트 위임으로 선택 언어 상태 변경 → `filter()` 결과만 카드 재렌더링
7. 시스템 테마 감지 → 초기 테마 상태 결정 → 라이트/다크 CSS 변수 적용

## 선택 과제 구현 메모

- 언어별 필터: GitHub API 응답의 `language` 값을 모아 버튼을 만들고, 선택한 언어와 일치하는 저장소만 `filter()`로 골라 카드를 다시 렌더링합니다.
- 타이핑 효과: `setTimeout()`으로 Hero 문구를 한 글자씩 입력·삭제하며 세 문구를 순환합니다.
- 시스템 다크 모드: 저장된 수동 테마가 없으면 `matchMedia('(prefers-color-scheme: dark)')`를 사용합니다. 사용자가 버튼으로 테마를 선택하면 LocalStorage 값이 시스템 설정보다 우선합니다.
- 실제 폼 전송: `contact-form`의 `data-form-endpoint`에 Formspree에서 발급한 주소를 연결하고, `fetch()`와 `FormData`로 문의 내용을 전송합니다.

## 테스트 체크리스트

- [x] 데스크톱 레이아웃 확인
- [x] 모바일 레이아웃과 메뉴 버튼 확인
- [x] 다크 모드와 새로고침 유지 확인
- [x] GitHub API 프로젝트 목록 및 오류 재시도 구조 확인
- [x] GitHub HTTP 오류와 네트워크 오류 메시지 구분
- [x] 입력 중 필드별 재검증 확인
- [x] 이벤트 위임과 STATE 객체 구조 확인
- [x] 폼 빈 값·이메일 형식 검증 확인
- [x] Formspree endpoint 연결
- [x] GitHub Pages 배포 확인

## 스크린샷

### 현재 데스크톱 화면

![현재 데스크톱 화면](screenshots/desktop-current.png)

### 현재 모바일 화면

![현재 모바일 화면](screenshots/mobile-current.png)

기존 참고 스크린샷도 보존했습니다.

### 데스크톱 · 다크 모드

![데스크톱 다크 모드](screenshots/desktop-dark.png)

### 모바일 · 다크 모드

![모바일 다크 모드](screenshots/mobile-dark.png)

## 배운 점

사용자 이벤트가 상태를 바꾸고, 그 상태가 DOM 업데이트로 이어지는 흐름을 직접 구현했습니다. 이 경험은 이후 React에서 상태와 렌더링을 이해하는 기초가 됩니다.
