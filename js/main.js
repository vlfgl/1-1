// =========================================
// 설정값 (README에 명시할 기준값)
// =========================================
const NAV_SCROLL_THRESHOLD = 60;   // 네비게이션 배경 변경 기준(px)
const TOP_BUTTON_THRESHOLD = 300;  // 스크롤 탑 버튼 표시 기준(px)
const OBSERVER_THRESHOLD = 0.2;    // 섹션이 20% 보이면 애니메이션

// =========================================
// DOM 요소 선택
// =========================================
const header = document.querySelector('.header');
const navToggle = document.querySelector('.nav__toggle');
const navMenu = document.querySelector('.nav__menu');
const anchorLinks = document.querySelectorAll('a[href^="#"]');
const scrollTopBtn = document.querySelector('.scroll-top');
const themeToggle = document.querySelector('.theme-toggle');
const sections = document.querySelectorAll('main section:not(#hero)');

// =========================================
// 1. 햄버거 메뉴 토글
// =========================================
const closeMenu = () => {
  navMenu.classList.remove('active');
  navToggle.setAttribute('aria-expanded', 'false');
};

navToggle.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('active'); // 붙였으면 true, 뗐으면 false
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

// =========================================
// 2. 부드러운 스크롤
// =========================================
anchorLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href'); // 예: "#about"
    const target = document.querySelector(targetId);
    if (!target) return;

    event.preventDefault(); // 기본 동작(순간이동 점프) 막기
    target.scrollIntoView({ behavior: 'smooth' });
    closeMenu(); // 모바일에서 메뉴 누르면 메뉴 닫기
  });
});

// =========================================
// 3 & 4. 스크롤 이벤트: 네비 배경 + 스크롤 탑 버튼
// =========================================
const handleScroll = () => {
  const { scrollY } = window; // 구조분해 할당

  // toggle(클래스, 조건): 조건이 true면 추가, false면 제거
  header.classList.toggle('scrolled', scrollY > NAV_SCROLL_THRESHOLD);
  scrollTopBtn.classList.toggle('visible', scrollY > TOP_BUTTON_THRESHOLD);
};

window.addEventListener('scroll', handleScroll);
handleScroll(); // 새로고침했을 때 중간 위치면 바로 반영

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// =========================================
// 5. 다크 모드 (상태 → 렌더링 패턴)
// =========================================
const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

const getInitialTheme = () => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) return savedTheme;                 // 1순위: 사용자가 고른 값
  return systemDarkQuery.matches ? 'dark' : 'light'; // 2순위: 시스템 설정
};

const themeState = {
  theme: getInitialTheme(),
};

const renderTheme = () => {
  document.documentElement.dataset.theme = themeState.theme; // <html data-theme="...">
  themeToggle.textContent = themeState.theme === 'dark' ? '☀️' : '🌙';
};

themeToggle.addEventListener('click', () => {
  // 1) 상태 변경
  themeState.theme = themeState.theme === 'dark' ? 'light' : 'dark';
  // 2) 상태 저장
  localStorage.setItem('theme', themeState.theme);
  // 3) 화면 반영
  renderTheme();
});

renderTheme(); // 페이지 로드 시 초기 테마 적용

// 사용자가 직접 고른 적 없으면 OS 설정 변경을 실시간으로 따라감
systemDarkQuery.addEventListener('change', (event) => {
  if (localStorage.getItem('theme')) return;
  themeState.theme = event.matches ? 'dark' : 'light';
  renderTheme();
});

// =========================================
// 6. 스크롤 애니메이션 (Intersection Observer)
// =========================================
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add('show');
      observer.unobserve(target); // 한 번 나타나면 더 감시 안 함
    });
  },
  { threshold: OBSERVER_THRESHOLD }
);

sections.forEach((section) => {
  section.classList.add('fade-in');
  observer.observe(section);
});

// =========================================
// 7. 폼 유효성 검사 + 실제 전송 (상태 → 렌더링 패턴)
// =========================================
const FORMSPREE_URL = 'https://formspree.io/f/xyejeovq'; // ← 받은 주소로 교체

const contactForm = document.querySelector('.contact__form');
const successMessage = document.querySelector('.form__success');
const submitButton = contactForm.querySelector('button[type="submit"]');
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 필드별 검사 규칙: 문제가 있으면 에러 메시지, 없으면 빈 문자열
const validators = {
  name: (value) => (value ? '' : '이름을 입력해 주세요.'),
  email: (value) => {
    if (!value) return '이메일을 입력해 주세요.';
    if (!EMAIL_REGEX.test(value)) return '올바른 이메일 형식이 아닙니다. (예: me@example.com)';
    return '';
  },
  message: (value) => (value ? '' : '메시지를 입력해 주세요.'),
};

// 상태
const formState = {
  errors: { name: '', email: '', message: '' },
  submitted: false,     // 제출을 한 번이라도 시도했는지
  sendStatus: 'idle',   // 'idle' | 'sending' | 'success' | 'error'
  senderName: '',
};

// 상태 변경: 필드 하나 검사
const validateField = (field) => {
  const value = contactForm.elements[field].value.trim();
  formState.errors[field] = validators[field](value);
};

// 렌더링 1: 필드 에러
const renderErrors = () => {
  Object.entries(formState.errors).forEach(([field, message]) => {
    const input = contactForm.elements[field];
    const errorEl = document.querySelector(`#${field}-error`);
    const hasError = Boolean(message);

    errorEl.textContent = message;
    input.classList.toggle('invalid', hasError);
    input.setAttribute('aria-invalid', String(hasError));
  });
};

// 렌더링 2: 전송 상태
const renderSendStatus = () => {
  const { sendStatus, senderName } = formState;
  const isSending = sendStatus === 'sending';

  submitButton.disabled = isSending;
  submitButton.textContent = isSending ? '전송 중...' : 'Send';

  const messages = {
    idle: '',
    sending: '',
    success: `${senderName}님, 메시지가 전송되었습니다! 곧 연락드릴게요 😊`,
    error: '전송에 실패했어요. 잠시 후 다시 시도해 주세요.',
  };

  successMessage.textContent = messages[sendStatus];
  successMessage.classList.toggle('is-error', sendStatus === 'error');
};

// input 이벤트: 제출 시도 이후에만 실시간 재검사
contactForm.addEventListener('input', (event) => {
  const { name } = event.target;

  // 다시 입력하면 성공/실패 메시지 지우기 (전송 중엔 유지)
  if (formState.sendStatus !== 'sending') {
    formState.sendStatus = 'idle';
    renderSendStatus();
  }

  if (!formState.submitted || !(name in validators)) return;
  validateField(name);
  renderErrors();
});

// submit 이벤트: 검증 → 전송
contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (formState.sendStatus === 'sending') return; // 중복 제출 방지

  // 1) 검증
  formState.submitted = true;
  Object.keys(validators).forEach(validateField);
  renderErrors();

  const firstErrorField = Object.keys(formState.errors).find(
    (field) => formState.errors[field]
  );

  if (firstErrorField) {
    contactForm.elements[firstErrorField].focus();
    return;
  }

  // 2) 전송 시작
  formState.senderName = contactForm.elements.name.value.trim();
  formState.sendStatus = 'sending';
  renderSendStatus();

  try {
    const response = await fetch(FORMSPREE_URL, {
      method: 'POST',
      body: new FormData(contactForm),        // name 속성 기준으로 입력값을 묶어 줌
      headers: { Accept: 'application/json' }, // 페이지 이동 대신 JSON 응답 받기
    });

    if (!response.ok) {
      throw new Error(`전송 실패 (${response.status})`);
    }

    // 3-a) 성공
    formState.sendStatus = 'success';
    formState.submitted = false;
    contactForm.reset();
  } catch (error) {
    // 3-b) 실패: 입력 내용은 그대로 둠
    console.error(error);
    formState.sendStatus = 'error';
  }

  renderSendStatus();
});

// =========================================
// 8. GitHub API 연동 (상태 → 렌더링 패턴)
// =========================================
const GITHUB_USERNAME = 'vlfgl';
const MAX_PROJECTS = 6; // 표시할 최대 프로젝트 수
// 표시할 언어 이름 바꾸기 (Jupyter Notebook → Python)
const LANGUAGE_ALIASES = {
  'Jupyter Notebook': 'Python',
};
const API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`;

const projectsStatus = document.querySelector('.projects__status');
const projectsGrid = document.querySelector('.projects__grid');
const projectsFilters = document.querySelector('.projects__filters');

// 상태
const projectsState = {
  status: 'loading', // 'loading' | 'success' | 'error'
  repos: [],
  errorMessage: '',
  filter: 'All', // 추가: 현재 선택된 언어
};

// HTML 특수문자 이스케이프 (설명에 <, > 등이 있어도 안전하게)
const escapeHTML = (text) =>
  text.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);

// 저장소 객체 하나 → 카드 HTML 문자열 (구조분해 + 템플릿 리터럴)
const createProjectCard = ({ name, description, html_url, language, stargazers_count }) => `
  <article class="project-card">
    <h3 class="project-card__title">${escapeHTML(name)}</h3>
    <p class="project-card__desc">${escapeHTML(description || '설명이 없습니다.')}</p>
    <div class="project-card__meta">
      <span>${escapeHTML(language || '—')}</span>
      <span>⭐ ${stargazers_count}</span>
    </div>
    <a href="${html_url}" class="project-card__link" target="_blank" rel="noopener">GitHub에서 보기 →</a>
  </article>
`;

// 저장소 목록에서 언어 목록 뽑기 (중복 제거)
const getLanguages = (repos) => [
  'All',
  ...new Set(repos.map(({ language }) => language).filter(Boolean)),
];

// 필터 버튼 렌더링
const renderFilters = () => {
  const { status, repos, filter } = projectsState;

  if (status !== 'success' || repos.length === 0) {
    projectsFilters.innerHTML = '';
    return;
  }

  projectsFilters.innerHTML = getLanguages(repos)
    .map((language) => {
      const isActive = language === filter;
      return `
        <button type="button"
          class="filter-btn ${isActive ? 'active' : ''}"
          data-language="${escapeHTML(language)}"
          aria-pressed="${isActive}">
          ${escapeHTML(language)}
        </button>
      `;
    })
    .join('');
};

// 렌더링: 상태에 따라 화면을 그림
const renderProjects = () => {
  const { status, repos, errorMessage, filter } = projectsState;

  renderFilters(); // 필터 버튼도 같은 상태로 함께 그림
  projectsStatus.innerHTML = '';
  projectsGrid.innerHTML = '';

  if (status === 'loading') {
    projectsStatus.innerHTML = `
      <div class="spinner" aria-hidden="true"></div>
      <p>로딩 중...</p>
    `;
    return;
  }

  if (status === 'error') {
    projectsStatus.innerHTML = `
      <p>프로젝트를 불러올 수 없습니다.</p>
      <p class="projects__error-detail">${escapeHTML(errorMessage)}</p>
      <button type="button" class="btn btn--primary retry-btn">다시 시도</button>
    `;
    return;
  }

  if (repos.length === 0) {
    projectsStatus.innerHTML = '<p>표시할 프로젝트가 없습니다.</p>';
    return;
  }

  // 거르고 → 자르기
  const visibleRepos = repos
    .filter(({ language }) => filter === 'All' || language === filter)
    .slice(0, MAX_PROJECTS);

  projectsGrid.innerHTML = visibleRepos.map(createProjectCard).join('');
};

// 데이터 가져오기: 상태 변경 → 렌더링
const fetchProjects = async () => {
  projectsState.status = 'loading';
  renderProjects();

  try {
    const response = await fetch(API_URL);

    // fetch는 4xx/5xx여도 에러를 안 던지므로 직접 확인
    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('GitHub API 요청 한도(시간당 60회)를 초과했어요. 잠시 후 다시 시도해 주세요.');
      }
      if (response.status === 404) {
        throw new Error('GitHub 사용자를 찾을 수 없어요.');
      }
      throw new Error(`서버 오류가 발생했어요. (${response.status})`);
    }

    console.log('남은 API 요청 수:', response.headers.get('X-RateLimit-Remaining'));

    const data = await response.json();
    projectsState.repos = data
      .filter(({ fork }) => !fork) // 포크 제외
      .map((repo) => ({
        ...repo, // 원래 정보 복사
        language: LANGUAGE_ALIASES[repo.language] ?? repo.language, // 언어 이름만 바꾸기
      }));
    projectsState.status = 'success';
  } catch (error) {
    console.error(error); // 실제 에러는 Console에서 확인
    projectsState.status = 'error';
    projectsState.errorMessage =
      error instanceof TypeError ? '네트워크 연결을 확인해 주세요.' : error.message;
  }

  renderProjects();
};

// 재시도 버튼: 나중에 생기는 버튼이라 부모에 이벤트 위임
projectsStatus.addEventListener('click', (event) => {
  if (event.target.closest('.retry-btn')) {
    fetchProjects();
  }
});

// 필터 버튼도 동적으로 생기므로 이벤트 위임
projectsFilters.addEventListener('click', (event) => {
  const button = event.target.closest('.filter-btn');
  if (!button) return;

  projectsState.filter = button.dataset.language; // 상태 변경
  renderProjects();                               // 렌더링
});

fetchProjects();

// =========================================
// 9. 타이핑 효과 (보너스)
// =========================================
const TYPING_PHRASES = [
  'AI Learner',
  'Machine Learning Explorer',
  'Always Learning, Always Growing',
];
const TYPING_SPEED = 100;          // 한 글자 쓰는 간격(ms)
const DELETING_SPEED = 50;         // 한 글자 지우는 간격(ms)
const PAUSE_AFTER_TYPING = 1500;   // 다 쓴 뒤 멈춤(ms)
const PAUSE_AFTER_DELETING = 400;  // 다 지운 뒤 멈춤(ms)

const typingText = document.querySelector('.typing__text');

// 상태
const typingState = {
  phraseIndex: 0,   // 몇 번째 문장인지
  charIndex: 0,     // 몇 글자까지 보여줄지
  isDeleting: false,
};

// 렌더링
const renderTyping = () => {
  const { phraseIndex, charIndex } = typingState;
  typingText.textContent = TYPING_PHRASES[phraseIndex].slice(0, charIndex);
};

// 상태 변경 → 렌더링 → 다음 예약
const typeLoop = () => {
  const { phraseIndex, charIndex, isDeleting } = typingState;
  const phrase = TYPING_PHRASES[phraseIndex];
  let delay = isDeleting ? DELETING_SPEED : TYPING_SPEED;

  if (!isDeleting && charIndex === phrase.length) {
    // 다 썼으면 → 잠깐 멈췄다가 지우기 시작
    typingState.isDeleting = true;
    delay = PAUSE_AFTER_TYPING;
  } else if (isDeleting && charIndex === 0) {
    // 다 지웠으면 → 다음 문장으로
    typingState.isDeleting = false;
    typingState.phraseIndex = (phraseIndex + 1) % TYPING_PHRASES.length;
    delay = PAUSE_AFTER_DELETING;
  } else {
    // 한 글자 쓰기 또는 지우기
    typingState.charIndex += isDeleting ? -1 : 1;
  }

  renderTyping();
  setTimeout(typeLoop, delay);
};

// 움직임 줄이기 설정을 켠 사용자에겐 애니메이션 없이 첫 문장만 표시
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion) {
  typingText.textContent = TYPING_PHRASES[0];
} else {
  typeLoop();
}