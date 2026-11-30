/**
 * INS Corp. - Main JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  // 모바일 메뉴 배경 딤(오버레이) 요소 생성 및 body 추가
  let backdrop = document.querySelector('.nav-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    document.body.appendChild(backdrop);
  }

  const closeMobileMenu = () => {
    if (navMenu) navMenu.classList.remove('open');
    if (mobileToggle) {
      mobileToggle.classList.remove('active');
      mobileToggle.setAttribute('aria-expanded', 'false');
    }
    if (backdrop) backdrop.classList.remove('active');
    document.body.style.overflow = '';
  };

  const openMobileMenu = () => {
    if (navMenu) navMenu.classList.add('open');
    if (mobileToggle) {
      mobileToggle.classList.add('active');
      mobileToggle.setAttribute('aria-expanded', 'true');
    }
    if (backdrop) backdrop.classList.add('active');
    document.body.style.overflow = 'hidden'; // 배경 스크롤 방지
  };

  // 모바일 메뉴 열기/닫기 토글
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = navMenu.classList.contains('open');
      if (isOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  // 배경 딤(오버레이) 클릭 시 메뉴 닫기
  if (backdrop) {
    backdrop.addEventListener('click', closeMobileMenu);
  }

  // 모바일/태블릿 화면에서 드롭다운 서브메뉴 토글
  const dropdownItems = document.querySelectorAll('.nav-item.has-dropdown');
  dropdownItems.forEach(item => {
    const link = item.querySelector('.nav-link');
    if (link) {
      link.addEventListener('click', (e) => {
        // 모바일/태블릿 화면(1200px 이하)일 때 클릭으로 서브메뉴 토글
        if (window.innerWidth <= 1200) {
          e.preventDefault();
          const isOpen = item.classList.toggle('open');
          link.setAttribute('aria-expanded', isOpen);
        }
      });
    }
  });

  // ESC 키 누를 때 모바일 메뉴 닫기
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu && navMenu.classList.contains('open')) {
      closeMobileMenu();
      if (mobileToggle) mobileToggle.focus();
    }
  });

  // 창 크기를 데스크톱 크기로 다시 키웠을 때 모바일 상태 자동 리셋
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1200 && navMenu && navMenu.classList.contains('open')) {
      closeMobileMenu();
    }
  });

  // 스크롤 시 헤더에 입체적인 그림자(.scrolled) 추가하여 본문과 명확히 구분
  const siteHeader = document.querySelector('.site-header');
  const handleScroll = () => {
    if (siteHeader) {
      if (window.scrollY > 10) {
        siteHeader.classList.add('scrolled');
      } else {
        siteHeader.classList.remove('scrolled');
      }
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // 초기 로드 시 위치 반영

  // 다크 모드 / 라이트 모드 테마 전환 및 저장 로직
  const themeToggle = document.getElementById('themeToggle');
  const getPreferredTheme = () => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };

  const setTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
      themeToggle.setAttribute('title', theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
    }
  };

  // 초기 상태 적용
  setTheme(getPreferredTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      setTheme(next);
    });
  }

  // OS 테마 변경 감지 (수동 설정 없을 때)
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
      setTheme(e.matches ? 'dark' : 'light');
    }
  });

  // 스크롤 리빌 (Scroll Reveal / Fade-up on Scroll) 애니메이션 - 오직 첫 페이지(index.html)에만 적용
  const initScrollReveal = () => {
    // 첫 페이지(index.html / body.page-home)가 아니면 애니메이션을 실행하지 않음
    const isHomePage =
      document.body.classList.contains('page-home') ||
      window.location.pathname.endsWith('index.html') ||
      window.location.pathname.endsWith('/') ||
      window.location.pathname === '';

    if (!isHomePage) {
      return;
    }

    // 첫 페이지 본문 섹션 헤더, 카드, 네트워크 맵, 파트너 배너 타겟팅
    const targets = document.querySelectorAll(
      '.section-header, .card, .network-map-card, .partner-banner'
    );

    if (!targets.length) return;

    // 그리드 내부 카드들에 순차적 딜레이(Stagger) 부여
    document.querySelectorAll('.grid-2, .grid-3, .grid-4').forEach((grid) => {
      const cards = grid.querySelectorAll('.card');
      cards.forEach((card, index) => {
        const delayClass = `scroll-delay-${(index % 4) + 1}`;
        card.classList.add(delayClass);
      });
    });

    targets.forEach((el) => {
      el.classList.add('scroll-reveal');
    });

    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        {
          root: null,
          rootMargin: '0px 0px -40px 0px', // 요소가 뷰포트 하단 40px 위로 들어올 때 트리거
          threshold: 0.12,
        }
      );

      targets.forEach((el) => revealObserver.observe(el));
    } else {
      // IntersectionObserver 미지원 환경 fallback
      targets.forEach((el) => el.classList.add('is-visible'));
    }
  };

  initScrollReveal();
});
