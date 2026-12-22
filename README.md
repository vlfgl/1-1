# 나를 소개하는 웹페이지 처음부터 만들기

외부 라이브러리 없이 순수 HTML, CSS, JavaScript로 만든 반응형 포트폴리오 웹사이트입니다.
"이벤트 → 상태 변경 → 화면 업데이트" 흐름을 직접 구현하는 데 집중했습니다.

- **배포 URL**: https://vlfgl.github.io/1-1/
- **사용 기술**: HTML5 · CSS3 (변수, Flexbox, Grid, 미디어 쿼리) · JavaScript ES6+ (DOM, Fetch, Intersection Observer, localStorage) · GitHub REST API · Formspree · GitHub Pages

| 데스크톱 | 모바일 | 다크 모드 |
|---|---|---|
| ![데스크톱](images/screenshots/desktop.png) | ![모바일](images/screenshots/mobile.png) | ![다크 모드](images/screenshots/dark.png) |

## 과제 목표 → README 위치

| 과제 목표 | 설명한 곳 |
|---|---|
| 시맨틱 태그를 쓰는 이유와 구조 설계 기준 | [2-2](#2-2-시맨틱-태그와-선택-기준) |
| Flexbox와 Grid의 차이, 선택 기준 | [3-4](#3-4-flexbox와-grid) |
| `querySelector` → `addEventListener` 흐름 | [2-4](#2-4-onclick-대신-addeventlistener) |
| 화살표 함수, 구조분해 할당, map/filter | [3-3](#3-3-github-데이터--카드-ui-변환-과정) |
| fetch + async/await, 로딩/성공/실패 UI | [3-2](#3-2-asyncawait와-trycatch-분기), [1](#1-기능-동작) |
| 이벤트 → 상태 변경 → DOM 업데이트 | [3-1](#3-1-이벤트--상태-변경--화면-업데이트), [4-1](#4-1-상태-객체를-따로-만든-이유) |

---

## 1. 기능 동작

| 평가 항목 | 구현 |
|---|---|
| 모바일 레이아웃 | 모바일 퍼스트, 브레이크포인트 768px / 1024px. 768px 미만에서 메뉴가 숨겨지고 햄버거 버튼 표시, 카드는 1→2→3열 |
| 다크/라이트 전환 + 유지 | 토글 시 `<html data-theme>` 변경, localStorage에 저장해 새로고침 후에도 유지 |
| 햄버거 / 스크롤 애니메이션 / 맨 위로 | `classList.toggle('active')` / Intersection Observer(threshold 0.2)로 페이드인 / 300px 이상 스크롤 시 버튼 표시 |
| GitHub API + 상태 구분 | 로딩(스피너) · 성공(카드) · 에러(메시지 + 다시 시도 버튼) · 빈 상태(안내 메시지) |
| 폼 즉각 피드백 | 필수값 누락, 이메일 형식 오류를 입력칸 아래 표시. 첫 제출 이후에는 입력할 때마다 실시간 재검사 |

**기준값**: 네비게이션 배경 변경 60px · 스크롤 탑 버튼 300px · 애니메이션 threshold 0.2 · 프로젝트 최대 6개(포크 제외, 최신순)

---

## 2. 구조와 코드 작성 원칙

### 2-1. HTML, CSS, JS 파일 분리

```
├── index.html      구조 (무엇이 있는가)
├── css/style.css   표현 (어떻게 보이는가)
├── js/main.js      동작 (어떻게 반응하는가)
└── images/
```

역할별로 나누면 한 가지를 고칠 때 다른 파일을 건드리지 않아도 되고, 브라우저가 CSS와 JS 파일을 따로 캐시해 재사용할 수 있습니다. JS는 `defer`로 연결해 HTML을 다 읽은 뒤 실행되게 했습니다.

### 2-2. 시맨틱 태그와 선택 기준

| 태그 | 사용한 곳 | 기준 |
|---|---|---|
| `header` + `nav` | 로고, 섹션 이동 메뉴 | 페이지 상단 소개 영역, 주요 이동 링크 모음 |
| `main` | 본문 전체 | 페이지의 핵심 내용, 한 번만 사용 |
| `section` | Hero, About, Skills, Projects, Contact | 제목(h2)을 가진 주제 단위 |
| `article` | 프로젝트 카드 | 떼어내도 의미가 통하는 독립 콘텐츠 |
| `footer` | 저작권, 소셜 링크 | 페이지 하단 정보 |

`div`만 쓰면 브라우저, 검색엔진, 스크린리더가 영역의 의미를 알 수 없습니다. 시맨틱 태그는 구조를 코드 자체로 설명해 줍니다. 제목은 `h1`(이름) 1개, 섹션 제목은 `h2`로 계층을 맞췄고, 이미지에는 `alt`, 폼에는 `label for` ↔ `input id`를 연결했습니다.

### 2-3. CSS 변수로 관리한 이점

```css
:root {
  --color-bg: #ffffff;
  --color-primary: #4f46e5;
  --space-md: 1.5rem;
}
[data-theme="dark"] {
  --color-bg: #0f1115;      /* 바뀌는 색만 덮어씀 */
  --color-primary: #818cf8;
}
```

- **다크 모드가 변수 교체로 끝남**: 모든 규칙의 색을 다시 쓰지 않고, `[data-theme="dark"]`에서 색 변수 값만 바꾸면 전체에 반영됩니다.
- **한 곳만 고치면 됨**: 메인 색을 바꾸면 버튼, 링크, 필터, 스크롤 버튼이 한 번에 바뀝니다.
- **일관성**: 간격, 폰트 크기를 정해진 값 안에서만 써서 디자인이 흐트러지지 않습니다.

실제로 버튼 글자색을 `#fff`로 고정했던 곳이 다크 모드에서 잘 안 보이는 문제가 있었고, `--color-on-primary` 변수로 바꿔 해결했습니다.

### 2-4. onclick 대신 addEventListener

```js
const navToggle = document.querySelector('.nav__toggle'); // 1. 요소 찾기
navToggle.addEventListener('click', () => {               // 2. 이벤트 연결
  navMenu.classList.toggle('active');                     // 3. 화면 변경
});
```

| | `onclick="..."` (인라인) | `addEventListener` |
|---|---|---|
| 역할 분리 | HTML에 JS가 섞임 | HTML은 구조, JS는 동작으로 분리 |
| 여러 핸들러 | 하나만 지정 가능(덮어씀) | 같은 요소에 여러 개 연결 가능 |
| 함수 연결 | 전역에 노출된 함수 이름만 문자열로 호출 | 변수에 담긴 어떤 함수든 직접 연결 |
| 제거 | 어려움 | `removeEventListener`로 해제 |

나중에 생기는 요소(재시도 버튼, 필터 버튼)는 처음에 `querySelector`로 찾을 수 없어서, 항상 존재하는 부모에 이벤트를 걸고 `event.target.closest()`로 확인하는 **이벤트 위임**을 사용했습니다.

---

## 3. 핵심 로직

### 3-1. 이벤트 → 상태 변경 → 화면 업데이트

**다크 모드 예시**

```js
const themeState = { theme: getInitialTheme() }; // 저장값 → 없으면 시스템 설정

const renderTheme = () => {                                   // ③ 화면 업데이트
  document.documentElement.dataset.theme = themeState.theme;
  themeToggle.textContent = themeState.theme === 'dark' ? '☀️' : '🌙';
};

themeToggle.addEventListener('click', () => {                 // ① 이벤트
  themeState.theme = themeState.theme === 'dark' ? 'light' : 'dark'; // ② 상태 변경
  localStorage.setItem('theme', themeState.theme);
  renderTheme();
});
```

| 기능 | ① 이벤트 | ② 상태 | ③ 렌더링 |
|---|---|---|---|
| 다크 모드 | 토글 클릭 | `themeState.theme` | `renderTheme()` |
| 프로젝트 | API 호출 / 재시도 클릭 | `projectsState.status` | `renderProjects()` |
| 폼 검증 | 입력 / 제출 | `formState.errors` | `renderErrors()` |
| 프로젝트 필터 | 언어 버튼 클릭 | `projectsState.filter` | `renderProjects()` |

### 3-2. async/await와 try/catch 분기

```js
const fetchProjects = async () => {
  projectsState.status = 'loading';           // 로딩 상태로 변경 → 스피너
  renderProjects();

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {                       // fetch는 403/404에도 에러를 안 던짐
      throw new Error(...);                   // → 직접 던져 catch로 보냄 (403 레이트 리밋 포함)
    }
    const data = await response.json();
    projectsState.repos = data.filter((repo) => !repo.fork);
    projectsState.status = 'success';         // 성공 → 카드 (0개면 빈 상태 메시지)
  } catch (error) {
    projectsState.status = 'error';           // 실패 → 메시지 + 다시 시도 버튼
    projectsState.errorMessage = error.message;
  }

  renderProjects();
};
```

빈 상태는 별도 status 없이 `success` + `repos.length === 0`으로 판단합니다. 다른 값에서 계산할 수 있는 값은 상태로 중복 저장하지 않았습니다.

### 3-3. GitHub 데이터 → 카드 UI 변환 과정

```js
const createProjectCard = ({ name, description, html_url, language, stargazers_count }) => `
  <article class="project-card">
    <h3 class="project-card__title">${escapeHTML(name)}</h3>
    ...
  </article>`;

const visibleRepos = repos
  .filter(({ language }) => filter === 'All' || language === filter) // 1. 언어로 거르기
  .slice(0, MAX_PROJECTS);                                            // 2. 6개로 자르기

projectsGrid.innerHTML = visibleRepos
  .map(createProjectCard)                                             // 3. 객체 → HTML 문자열
  .join('');                                                          // 4. 하나로 이어 붙여 삽입
```

1. `filter`: 포크한 저장소, 선택한 언어가 아닌 저장소를 제외
2. `slice`: 최대 6개만 남김 (거른 **다음에** 잘라야 개수가 정확함)
3. `map`: 저장소 객체 배열 → 카드 HTML 문자열 배열로 변환
4. `join('')`: 쉼표 없이 이어 붙여 `innerHTML`에 삽입

- **화살표 함수**: 콜백을 짧게 써서 "무엇을 하는지"만 드러나게 했습니다.
- **구조분해 할당**: API 객체에서 필요한 필드만 매개변수로 바로 꺼냈습니다.
- **템플릿 리터럴**: 데이터를 넣은 HTML을 문자열로 만들었습니다. 외부 데이터라 `escapeHTML`로 특수문자를 처리했습니다.

### 3-4. Flexbox와 Grid

| | 적용한 곳 | 선택 이유 |
|---|---|---|
| **Flexbox** (1차원) | 네비게이션, Hero 버튼 묶음, Skills 태그, Footer | 한 줄 안에서 정렬하는 문제. `justify-content: space-between`으로 로고는 왼쪽, 메뉴는 오른쪽 |
| **Grid** (2차원) | 프로젝트 카드 목록 | 여러 줄과 열에 같은 폭의 카드를 배치하는 문제. `repeat(auto-fit, minmax(280px, 1fr))`로 미디어 쿼리 없이 1→2→3열 자동 전환 |

Flexbox는 **내용물에 맞춰** 한 방향으로 배치하고, Grid는 **칸을 먼저 정하고** 내용을 채웁니다.

---

## 4. 설계 의도

### 4-1. 상태 객체를 따로 만든 이유

```js
const projectsState = { status: 'loading', repos: [], errorMessage: '', filter: 'All' };
```

변수를 흩어 두어도 동작은 하지만, 객체로 묶으면 다음 이점이 있습니다.

- **화면의 근거가 한 곳에 모임**: `renderProjects()`는 이 객체 하나만 보고 화면을 그립니다. "지금 화면이 왜 이렇지?"를 이 객체만 보면 알 수 있습니다.
- **값끼리 어긋나지 않음**: 로딩 여부, 에러 여부, 데이터를 따로 관리하면 "로딩 중인데 에러도 true" 같은 모순이 생길 수 있습니다. `status` 하나로 관리해 막았습니다.
- **상태와 나머지 구분**: 바뀌는 값(상태)과 바뀌지 않는 값(설정 상수, DOM 요소)이 코드에서 구분됩니다.
- **기능 추가가 쉬움**: 언어 필터는 상태에 `filter` 하나를 추가하고 렌더 함수가 그 값을 읽게 하는 것만으로 만들었습니다.

이벤트 핸들러는 상태만 바꾸고, DOM을 바꾸는 코드는 렌더 함수에만 두었습니다. React의 `setState` → 리렌더링과 같은 구조입니다.

### 4-2. 모바일 퍼스트로 작성한 이유

- 기본 스타일을 **가장 좁은 화면 기준**으로 단순하게 쓰고, `@media (min-width: 768px / 1024px)`에서 넓은 화면용 배치만 **추가**했습니다.
- 데스크톱 레이아웃을 좁은 화면에 억지로 줄이는 것보다, 작은 화면에서 꼭 필요한 내용을 먼저 정하고 넓혀 가는 쪽이 덮어쓰는 규칙이 적고 단순합니다.
- 실제 방문자의 상당수가 모바일이라 가장 많이 보는 화면을 기본으로 삼았습니다.

---

## 5. 보너스 과제

| 과제 | 구현 |
|---|---|
| 언어별 필터 | 저장소 언어를 `[...new Set()]`으로 중복 제거해 버튼 생성, `filter()`로 목록 변경 |
| 타이핑 효과 | `setTimeout` 반복 호출로 Hero 문장을 한 글자씩 쓰고 지움. `prefers-reduced-motion` 사용자는 정적 표시 |
| 폼 실제 전송 | Formspree에 `fetch` POST. 전송 중 버튼 비활성화(중복 제출 방지), 실패 시 입력 내용 유지 |
| 시스템 다크 모드 감지 | `matchMedia('(prefers-color-scheme: dark)')`로 기본 테마 결정, 직접 선택한 값(localStorage)이 우선 |

---

## 실행 방법

1. `git clone https://github.com/vlfgl/1-1.git`
2. VS Code에서 폴더 열기 → `index.html` 우클릭 → Open with Live Server

> GitHub API는 인증 없이 시간당 60회 요청 제한이 있어, 초과 시(403) 에러 메시지와 다시 시도 버튼이 표시됩니다.
