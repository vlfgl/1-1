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
const themeState = {
  theme: localStorage.getItem('theme') || 'light',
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

renderTheme(); // 페이지 로드 시 저장된 테마 적용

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