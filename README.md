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

파일별 책임은 `index.html`이 콘텐츠 구조, `css/style.css`가 시각 스타일과 반응형 레이아웃, `js/main.js`가 이벤트·상태·API·DOM 업데이트를 담당하도록 나누었습니다.

## 구현 설명

### HTML

header, nav, main, section, article, footer를 사용해 콘텐츠의 의미와 구조를 분리했습니다. `header`는 사이트 상단과 메뉴, `nav`는 이동 링크, `main`은 핵심 콘텐츠, `section`은 Hero·About·Skills 같은 주제별 영역, `article`은 기술·프로젝트처럼 독립적으로 읽을 수 있는 카드, `footer`는 저작권과 링크를 담당합니다. 각 태그는 시각적 모양보다 콘텐츠의 역할과 접근성을 기준으로 선택했으며, 폼의 모든 입력 요소는 label의 for와 입력 요소의 id를 연결했습니다.

### CSS

:root의 CSS 변수를 색상·타이포·간격 그룹으로 나누어 관리하고, [data-theme="dark"]에서 색상 변수만 재정의했습니다. 네비게이션은 한 방향 정렬이 적합해 Flexbox를 사용했고, 프로젝트 카드는 행과 열을 함께 반응형으로 배치해야 해 repeat(auto-fit, minmax(...)) Grid를 사용했습니다. 모바일을 기본으로 작성한 뒤 768px에서 소개·기술·문의 영역을 2열로 확장하고, 1024px에서 Hero와 기술 카드를 데스크톱 구조로 확장했습니다. 작은 화면에서 먼저 필요한 CSS만 적용하므로 초기 렌더링 부담을 줄이고, 큰 화면에서는 필요한 레이아웃만 점진적으로 추가할 수 있습니다.

### JavaScript

HTML에는 동작을 직접 쓰지 않고 addEventListener로 JavaScript에서 이벤트를 관리했습니다. 메뉴·테마·제출 버튼처럼 요소가 고정된 기능은 해당 요소에 직접 연결하고, 언어 필터처럼 버튼이 동적으로 늘어나는 영역은 부모인 `projectFilters`에서 클릭을 한 번만 받는 이벤트 위임을 사용했습니다. 공통 부모에서 `event.target.closest('[data-language]')`를 확인하므로 버튼마다 리스너를 반복해서 만들 필요가 없습니다.

화면 상태는 `STATE` 객체의 `theme`, `repositories`, `selectedLanguage`, `typing`으로 중앙화했습니다. 사용자 이벤트가 `STATE`를 변경하면 `applyTheme`, `renderProjects`, `renderLanguageFilters`가 관련 DOM을 다시 그립니다. 이 구조로 현재 선택 언어와 API 데이터가 어디에 저장되고 언제 화면에 반영되는지 추적할 수 있습니다. querySelector, classList.toggle, textContent, innerHTML, map, filter, 구조분해 할당을 사용했습니다.

| 상태 필드 | 바뀌는 화면 | 담당 렌더 함수 |
| --- | --- | --- |
| `theme` | 전체 색상과 테마 버튼 문구 | `applyTheme()` |
| `repositories` | 프로젝트 카드와 언어 필터 | `renderProjects()`, `renderLanguageFilters()` |
| `selectedLanguage` | 선택 언어에 맞는 카드 목록 | `renderProjects()` |
| `typing` | Hero의 타이핑 문구 | `typeHeroPhrase()` |

### 상태 흐름 예시

1. 메뉴 버튼 클릭 → active 상태 변경 → 모바일 메뉴 표시
2. GitHub API 요청 → 로딩/성공/빈 목록/HTTP·네트워크 오류 상태 변경 → 프로젝트 카드 또는 재시도 메시지 갱신
3. 폼 입력 → 해당 필드만 재검증 → 필드 옆 오류 메시지 갱신
4. 폼 제출 → 전체 필수값·이메일 검증 → Formspree 전송 중/성공/실패 메시지 표시
5. 다크 모드 클릭 → LocalStorage에 테마 저장 → 전체 화면 스타일 변경
6. 언어 필터 클릭 → 이벤트 위임으로 선택 언어 상태 변경 → `filter()` 결과만 카드 재렌더링
7. 시스템 테마 감지 → 초기 테마 상태 결정 → 라이트/다크 CSS 변수 적용

다크 모드는 저장된 테마를 먼저 확인하고, 저장값이 없을 때만 시스템 설정을 사용합니다. 스크롤 애니메이션은 `.reveal` 클래스를 가진 Hero·About·Skills·성장 과정·Projects·Contact 섹션에 적용되며, 화면에 20% 이상 들어오면 한 번만 나타납니다. GitHub API 오류는 403(요청 한도), 404(사용자 주소), 500(서버 문제), 기타 HTTP 오류, 네트워크 오류로 나누어 안내합니다. 폼은 입력 중뿐 아니라 필드에서 벗어나는 `blur` 시점에도 해당 필드를 검증합니다.

## 선택 과제 구현 메모

- 언어별 필터: GitHub API 응답의 `language` 값을 모아 버튼을 만들고, 선택한 언어와 일치하는 저장소만 `filter()`로 고릅니다. 이후 `map()`이 각 저장소 객체를 카드 HTML로 변환하고 `projectCard()`가 카드 구조를 생성합니다.
- 타이핑 효과: `setTimeout()`으로 Hero 문구를 한 글자씩 입력·삭제하며 세 문구를 순환합니다.
- 시스템 다크 모드: 저장된 수동 테마가 없으면 `matchMedia('(prefers-color-scheme: dark)')`를 사용합니다. 사용자가 버튼으로 테마를 선택하면 LocalStorage 값이 시스템 설정보다 우선합니다. 즉, `저장값 확인 → 시스템 설정 확인 → 테마 적용` 순서입니다.
- 실제 폼 전송: `contact-form`의 `data-form-endpoint`에 Formspree에서 발급한 주소를 연결하고, `fetch()`와 `FormData`로 문의 내용을 전송합니다.

## 테스트 체크리스트

- [x] 데스크톱 레이아웃 확인
- [x] 모바일 레이아웃과 메뉴 버튼 확인
- [x] 다크 모드와 새로고침 유지 확인
- [x] GitHub API 프로젝트 목록 및 오류 재시도 구조 확인
- [x] GitHub HTTP 오류와 네트워크 오류 메시지 구분
- [x] 입력 중 필드별 재검증 확인
- [x] 필드 이탈(`blur`) 시점 검증 확인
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

이번 미션은 한 번에 완성된 결과를 만든 것이 아니라, 화면을 만들고 확인하고 고치는 과정을 반복하며 완성했습니다.

1. 먼저 HTML로 인사말, 자기소개, 기술 소개, 프로젝트, 문의하기 영역을 만들었습니다. 각 내용이 어디에 속하는지 나누어 생각하는 연습이 되었습니다.
2. 처음에는 데스크톱 화면을 기준으로 디자인했습니다. 그다음 화면을 좁혀 보니 메뉴와 카드가 불편하게 보이는 부분이 생겨 모바일 화면에 맞게 다시 고쳤습니다. 최종적으로는 작은 화면의 기본 모양을 먼저 두고, 화면이 커질 때 넓게 보이도록 정리했습니다.
3. JavaScript로 메뉴 버튼, 다크 모드, 맨 위로 가기 버튼, 움직이는 문구를 만들었습니다. 버튼을 누르면 화면이 바뀌는 과정을 직접 확인하면서, 사용자의 행동과 화면 변화가 연결되는 원리를 배웠습니다.
4. 문의하기 화면에는 이름·이메일·메시지를 비워 두거나 잘못 입력했을 때 알려주는 기능을 넣었습니다. 입력 중일 때뿐 아니라 입력을 끝내고 다른 곳을 눌렀을 때도 확인하도록 만들었습니다.
5. GitHub에서 프로젝트 목록을 불러왔습니다. 불러오는 중, 정상적으로 불러온 경우, 프로젝트가 없는 경우, 문제가 생긴 경우를 각각 화면에 표시하면서 실제 웹서비스가 여러 상황을 준비하는 이유를 알게 되었습니다.
6. 이미지 작업도 쉽지 않았습니다. 개인 사진을 그대로 공개하기보다 학습용 아바타를 사용했고, 얼굴·머리카락·배경이 자연스럽게 보이는 결과를 찾기 위해 여러 이미지를 비교했습니다. 최종 이미지를 `images` 폴더에 넣고 설명 글도 함께 정리했습니다.
7. 마지막에는 GitHub 저장소를 연결하고 파일을 올린 뒤, 저장하고 공개하는 과정을 확인했습니다. 업로드 직후 예전 화면이 보이는 일이 있어 저장소의 최신 기록, 공개 주소, 브라우저 새로고침을 차례로 확인했습니다.

가장 크게 배운 점은 어려운 부분을 한꺼번에 해결하려 하지 않고, 구조 만들기 → 화면 꾸미기 → 기능 넣기 → 확인하기 → 공개하기 순서로 나누면 끝까지 완성할 수 있다는 것입니다.
