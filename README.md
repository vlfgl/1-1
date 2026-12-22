# 나를 소개하는 웹페이지 처음부터 만들기

외부 라이브러리 없이 순수 HTML, CSS, JavaScript로 만든 반응형 포트폴리오 웹사이트입니다.
"이벤트 → 상태 변경 → 화면 업데이트" 흐름을 직접 구현하는 데 집중했습니다.

**배포 URL**: https://vlfgl.github.io/1-1/

## 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
|---|---|---|
| ![데스크톱](images/screenshots/desktop.png) | ![모바일](images/screenshots/mobile.png) | ![다크 모드](images/screenshots/dark.png) |

## 사용 기술

HTML5 · CSS3 (변수, Flexbox, Grid, 미디어 쿼리) · JavaScript ES6+ (DOM, Fetch, Intersection Observer, localStorage) · GitHub REST API · Formspree · GitHub Pages

## 요구사항 구현 요약

| 요구사항 | 구현 방법 |
|---|---|
| 시맨틱 구조 | `header` / `nav` / `main` / `section` / `article` / `footer`로 구성. Hero, About, Skills, Projects, Contact, Footer 6개 섹션. h1은 Hero에 1개, 섹션 제목은 h2 |
| 접근성 기본 | 모든 이미지에 `alt`, 폼은 `label for` ↔ `input id` 연결, 아이콘 버튼에 `aria-label` |
| CSS 변수 & 다크 모드 | `:root`에 색상·폰트·간격 변수 정의, `[data-theme="dark"]`에서 바뀌는 색 변수만 덮어씀 |
| 레이아웃 | 네비게이션은 Flexbox(로고 왼쪽, 메뉴 오른쪽), 프로젝트 카드는 Grid `repeat(auto-fit, minmax(280px, 1fr))` |
| 반응형 | 모바일 퍼스트(`min-width`만 사용), 브레이크포인트 768px / 1024px. 768px 미만에서 메뉴 숨김 + 햄버거 버튼 표시 |
| 시각 효과 | 버튼·카드 hover 시 `transform` + `transition`, 카드 `box-shadow` |
| JS 기본 규칙 | `defer`로 연결, `const`/`let`만 사용, `onclick`·인라인 스타일 없이 `addEventListener`와 클래스로 처리 |
| 햄버거 메뉴 | `classList.toggle('active')`, 메뉴 링크 클릭 시 자동 닫힘 |
| 부드러운 스크롤 | 앵커 클릭 시 `preventDefault()` 후 `scrollIntoView({ behavior: 'smooth' })` |
| 스크롤 이벤트 | 60px 이상에서 네비게이션 배경 변경, 300px 이상에서 스크롤 탑 버튼 표시 |
| 다크 모드 유지 | 테마를 localStorage에 저장해 새로고침 후에도 유지 |
| 스크롤 애니메이션 | Intersection Observer(threshold 0.2)로 섹션 진입 시 페이드인 |
| 폼 검증 | 필수값·이메일 형식 검사, 입력칸 아래 에러 메시지, `submit`에서 `preventDefault()` 후 성공 메시지 표시 |
| ES6+ 문법 | 화살표 함수, 템플릿 리터럴로 카드 HTML 생성, 구조분해 할당, `map`(데이터 → 카드) / `filter`(포크·언어 필터) / `forEach` |
| GitHub API | `fetch` + `async/await` + `try/catch`. 포크 제외, 최신순 최대 6개 표시 |
| API 상태 UI | 로딩(스피너), 성공(카드), 에러(메시지 + 다시 시도 버튼), 빈 상태 메시지. `response.ok`로 403(레이트 리밋)·404도 에러 처리 |

## 상태 → 렌더링 흐름

| 기능 | 이벤트 | 상태 | 렌더링 |
|---|---|---|---|
| 다크 모드 | 토글 클릭 | `themeState.theme` | `renderTheme()` → `<html data-theme>` 변경 |
| 프로젝트 | API 호출 / 재시도 | `projectsState.status` | `renderProjects()` → 로딩·카드·에러·빈 상태 |
| 폼 검증 | 입력 / 제출 | `formState.errors` | `renderErrors()` → 에러 메시지·테두리 표시 |
| 프로젝트 필터 | 언어 버튼 클릭 | `projectsState.filter` | `renderProjects()` → 목록 변경 |

화면을 바꾸는 코드는 각 `render` 함수에만 두고, 이벤트 핸들러는 상태만 변경하도록 분리했습니다.

## 기준값

| 항목 | 값 |
|---|---|
| 네비게이션 배경 변경 | 스크롤 60px 이상 |
| 스크롤 탑 버튼 표시 | 스크롤 300px 이상 |
| 스크롤 애니메이션 threshold | 0.2 |
| 프로젝트 표시 개수 | 최대 6개 |

## 보너스 과제

- **언어별 필터**: 저장소 언어 목록을 `Set`으로 추출해 버튼 생성, `filter()`로 목록 변경
- **타이핑 효과**: `setTimeout` 반복으로 Hero 문장을 한 글자씩 쓰고 지움 (`prefers-reduced-motion` 사용자는 정적 표시)
- **폼 실제 전송**: Formspree에 `fetch` POST, 전송 중 버튼 비활성화, 실패 시 입력 내용 유지
- **시스템 다크 모드 감지**: `matchMedia('(prefers-color-scheme: dark)')`로 기본 테마 결정, 직접 선택한 값(localStorage)이 우선

## 폴더 구조

```
├── index.html
├── css/style.css
├── js/main.js
└── images/
```

## 참고

GitHub API는 인증 없이 시간당 60회 요청 제한이 있어, 초과 시(403) 에러 메시지와 재시도 버튼이 표시됩니다.
