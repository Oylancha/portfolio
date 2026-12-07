/* ============================================
   LANGUAGE SWITCHER
   ============================================ */
function setLanguage(lang) {
  // Update HTML elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) {
      el.innerHTML = translations[lang][key];
    }
  });

  // Update active class on buttons
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-lang') === lang) {
      btn.classList.add('active');
    }
  });

  // Save preference
  localStorage.setItem('preferredLang', lang);
  document.documentElement.lang = lang;

  // Update cached texts for hero matrix effect
  if (window.recordHeroMatrixOriginalTexts) {
    window.recordHeroMatrixOriginalTexts();
  }
}

// Initialize language on load
document.addEventListener('DOMContentLoaded', () => {
  const savedLang = localStorage.getItem('preferredLang') || 'en';
  setLanguage(savedLang);

  // Add click listeners to all language buttons
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const lang = e.target.getAttribute('data-lang');
      setLanguage(lang);
    });
  });
});


/* ============================================
   TYPING ANIMATION
   ============================================ */
const typedTextEl = document.getElementById('typedText');
if (typedTextEl) {
  const phrases = [
    'cat projects.json',
    'echo "Welcome to my portfolio"',
    'ls ~/projects/',
    'git log --oneline -1',
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typeSpeed = 80;

  function typeWriter() {
    const currentPhrase = phrases[phraseIndex];

    if (!isDeleting) {
      typedTextEl.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;

      if (charIndex === currentPhrase.length) {
        isDeleting = true;
        typeSpeed = 2000; // pause before deleting
      } else {
        typeSpeed = 60 + Math.random() * 60;
      }
    } else {
      typedTextEl.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;

      if (charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typeSpeed = 400; // pause before next phrase
      } else {
        typeSpeed = 30;
      }
    }

    setTimeout(typeWriter, typeSpeed);
  }

  // Start typing
  setTimeout(typeWriter, 800);
}


/* ============================================
   SCROLL REVEAL (IntersectionObserver)
   ============================================ */
const revealElements = document.querySelectorAll(
  '.project-card, .about__text, .about__stats, .about__tech, .contact-card'
);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
);

revealElements.forEach((el) => revealObserver.observe(el));


/* ============================================
   COUNTER ANIMATION
   ============================================ */
const statNumbers = document.querySelectorAll('.stat__number[data-target]');

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.target);
        animateCounter(entry.target, target);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);

statNumbers.forEach((el) => counterObserver.observe(el));

function animateCounter(el, target) {
  let current = 0;
  const increment = Math.max(1, Math.floor(target / 30));
  const duration = 1500;
  const stepTime = duration / (target / increment);

  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = current;
  }, stepTime);
}


/* ============================================
   MOBILE MENU TOGGLE
   ============================================ */
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');

if (navToggle && mobileMenu) {
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    mobileMenu.classList.toggle('active');
  });

  // Close mobile menu when clicking a link
  mobileMenu.querySelectorAll('.mobile-menu__link').forEach((link) => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      mobileMenu.classList.remove('active');
    });
  });
}


/* ============================================
   SMOOTH & CINEMATIC SCROLL (AUTOSCROLL & WHEEL DAMPING)
   ============================================ */
let isAutoScrolling = false;
let wheelTargetY = window.scrollY;
let smoothWheelY = window.scrollY;
let isSmoothWheelActive = false;
let wheelRafId = null;

// Easing function: easeInOutSine (pure sinusoidal curve, zero-jerk start, cruise, and settle)
function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function cinematicScrollTo(targetY, duration = 1100, onComplete) {
  const startY = window.scrollY;
  const distance = targetY - startY;
  if (Math.abs(distance) < 2) return;

  isAutoScrolling = true;
  const startTime = performance.now();
  let cancelled = false;

  function cancel() {
    cancelled = true;
    isAutoScrolling = false;
    wheelTargetY = window.scrollY;
    smoothWheelY = window.scrollY;
    window.removeEventListener('wheel', cancel);
    window.removeEventListener('touchmove', cancel);
  }

  // Cancel autoscroll if user deliberately takes manual control
  window.addEventListener('wheel', cancel, { passive: true, once: true });
  window.addEventListener('touchmove', cancel, { passive: true, once: true });

  function step(now) {
    if (cancelled) return;
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const ease = easeInOutSine(progress);

    const currentY = startY + distance * ease;
    window.scrollTo(0, currentY);
    wheelTargetY = currentY;
    smoothWheelY = currentY;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      isAutoScrolling = false;
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchmove', cancel);
      if (onComplete) onComplete();
    }
  }

  requestAnimationFrame(step);
}

// Requirement 3: Slow down mouse wheel / trackpad scrolling from the main screen
function onMainScreenWheel(e) {
  if (isAutoScrolling) return;

  const heroEl = document.getElementById('hero');
  // Only apply main screen scroll damping on pages with a hero section (index page)
  if (!heroEl) return;

  const heroHeight = heroEl.offsetHeight || window.innerHeight;
  const currentY = window.scrollY;

  // Once scrolled past the hero into the rest of the site, allow normal native scrolling (both up and down)
  if (currentY >= heroHeight) {
    if (isSmoothWheelActive) {
      isSmoothWheelActive = false;
      if (wheelRafId) {
        cancelAnimationFrame(wheelRafId);
        wheelRafId = null;
      }
    }
    wheelTargetY = currentY;
    smoothWheelY = currentY;
    return;
  }

  // Inside the hero zone: slow down and smooth the scroll
  if (!isSmoothWheelActive) {
    wheelTargetY = currentY;
    smoothWheelY = currentY;
  }

  e.preventDefault();

  let delta = e.deltaY;
  if (e.deltaMode === 1) delta *= 20; // lines
  else if (e.deltaMode === 2) delta *= heroHeight; // pages

  // Dampen delta so even fast swipes/flicks are slowed down and smooth
  const MAX_STEP = 32;
  const sign = Math.sign(delta);
  const dampedDelta = sign * Math.min(Math.abs(delta) * 0.32, MAX_STEP);

  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  wheelTargetY = Math.max(0, Math.min(maxScroll, wheelTargetY + dampedDelta));

  if (!isSmoothWheelActive) {
    isSmoothWheelActive = true;
    wheelRafId = requestAnimationFrame(updateSmoothWheel);
  }
}

function updateSmoothWheel() {
  if (isAutoScrolling) {
    isSmoothWheelActive = false;
    wheelRafId = null;
    return;
  }

  const diff = wheelTargetY - smoothWheelY;
  // Factor 0.075 provides a smooth, gentle glide matching the autoscrolling pace
  smoothWheelY += diff * 0.075;

  window.scrollTo(0, smoothWheelY);

  if (Math.abs(diff) > 0.6) {
    wheelRafId = requestAnimationFrame(updateSmoothWheel);
  } else {
    smoothWheelY = wheelTargetY;
    window.scrollTo(0, smoothWheelY);
    isSmoothWheelActive = false;
    wheelRafId = null;
  }
}

// Only activate main screen wheel damping on pages that actually have the hero section
const heroElement = document.getElementById('hero');
if (heroElement) {
  window.addEventListener('wheel', onMainScreenWheel, { passive: false });

  // Keep wheel target coordinates synchronized when scrolling natively
  window.addEventListener('scroll', () => {
    if (!isSmoothWheelActive && !isAutoScrolling) {
      wheelTargetY = window.scrollY;
      smoothWheelY = window.scrollY;
    }
  }, { passive: true });
}

// Navigation smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const href = this.getAttribute('href');
    if (href === '#' || href === '') {
      cinematicScrollTo(0, 900);
      return;
    }
    const target = document.querySelector(href);
    if (!target) return;

    const navHeight = 72;
    const targetY = Math.max(0, target.getBoundingClientRect().top + window.scrollY - navHeight);

    const isHeroPage = document.getElementById('hero');
    const isFromHero = isHeroPage && (this.closest('.hero') || window.scrollY < 120);
    if (isFromHero) {
      if (window.triggerHeroMatrixBurst) {
        window.triggerHeroMatrixBurst();
      }
      cinematicScrollTo(targetY, 1100);
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// Clickable scroll indicator in hero
const scrollIndicatorBtn = document.getElementById('heroScrollIndicator');
if (scrollIndicatorBtn) {
  scrollIndicatorBtn.addEventListener('click', () => {
    const projectsEl = document.getElementById('projects');
    if (projectsEl) {
      const navHeight = 72;
      const targetY = Math.max(0, projectsEl.getBoundingClientRect().top + window.scrollY - navHeight);
      if (window.triggerHeroMatrixBurst) {
        window.triggerHeroMatrixBurst();
      }
      cinematicScrollTo(targetY, 1100);
    }
  });
  scrollIndicatorBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      scrollIndicatorBtn.click();
    }
  });
}


/* ============================================
   NAV BACKGROUND on scroll
   ============================================ */
let lastScroll = 0;
const nav = document.getElementById('nav');

window.addEventListener('scroll', () => {
  const currentScroll = window.scrollY;
  if (nav) {
    nav.classList.toggle('nav--scrolled', currentScroll > 80);
  }
  lastScroll = currentScroll;
}, { passive: true });


/* ============================================
   ACCORDION TOGGLE
   ============================================ */
document.querySelectorAll('.accordion__trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const accordion = trigger.closest('.accordion');
    const panel = accordion.querySelector('.accordion__panel');
    const isActive = accordion.classList.contains('active');

    if (isActive) {
      panel.style.maxHeight = panel.scrollHeight + 'px';
      panel.offsetHeight;
      panel.style.maxHeight = '0';
      accordion.classList.remove('active');
      trigger.setAttribute('aria-expanded', 'false');
    } else {
      accordion.classList.add('active');
      trigger.setAttribute('aria-expanded', 'true');
      panel.style.maxHeight = panel.scrollHeight + 'px';

      panel.addEventListener('transitionend', function handler() {
        if (accordion.classList.contains('active')) {
          panel.style.maxHeight = 'none';
        }
        panel.removeEventListener('transitionend', handler);
      });
    }
  });
});


/* ============================================
   UNITED MATRIX SYSTEM (FULL SITE + HERO DISSOLUTION)
   ============================================ */
(function initUnifiedMatrixSystem() {
  const canvas = document.getElementById('matrixCanvas');
  const heroEl = document.getElementById('hero');
  const heroContent = document.querySelector('.hero__content');
  const scrollIndicator = document.querySelector('.hero__scroll-indicator');
  const ctaButtons = document.querySelectorAll('.hero__cta .btn');

  if (!canvas || !heroEl || !heroContent) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;

  const FONT_SIZE = 14;
  const COL_WIDTH = 22;
  const SCROLL_THRESHOLD = 460; // Pixels of scroll travel to fully dissolve hero
  const BUTTON_DISSOLVE_DURATION = 950; // ms

  let columns = [];
  let emitterRects = [];

  let currentVisualProgress = 0;
  let scrollProgress = 0;
  let buttonDissolving = false;
  let buttonStartTime = 0;
  let buttonProgress = 0;

  // Text nodes management for binary scramble
  const nodeMap = new Map();
  const targetElements = [
    document.querySelector('.terminal__title'),
    document.querySelector('.terminal__prompt'),
    document.querySelector('.hero__title'),
    document.querySelector('.hero__subtitle'),
    document.querySelector('.hero__description'),
    ...ctaButtons,
    document.querySelector('.hero__scroll-indicator span')
  ].filter(Boolean);

  function recordOriginalTexts() {
    nodeMap.clear();
    targetElements.forEach((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
      let node;
      while ((node = walker.nextNode())) {
        if (node.parentElement && node.parentElement.id === 'typedText') {
          continue; // Leave typedText to typing animation
        }
        if (node.nodeValue && node.nodeValue.trim().length > 0) {
          nodeMap.set(node, node.nodeValue);
        }
      }
    });
  }
  window.recordHeroMatrixOriginalTexts = recordOriginalTexts;

  function updateElementBounds() {
    const heroRect = heroEl.getBoundingClientRect();
    const elements = [
      document.querySelector('.hero__terminal'),
      document.querySelector('.hero__title'),
      document.querySelector('.hero__subtitle'),
      document.querySelector('.hero__description'),
      ...ctaButtons,
      scrollIndicator
    ].filter(Boolean);

    emitterRects = elements.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
        width: r.width,
        height: r.height
      };
    });
  }

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    updateElementBounds();
    initColumns();
  }

  function initColumns() {
    const numCols = Math.ceil(width / COL_WIDTH);
    columns = [];

    for (let i = 0; i < numCols; i++) {
      const x = i * COL_WIDTH + COL_WIDTH / 2;
      const matchingEmitter = emitterRects.find(
        (rect) => x >= rect.left - 4 && x <= rect.right + 4
      );

      const length = 12 + Math.floor(Math.random() * 12);
      const chars = [];
      for (let j = 0; j < length; j++) {
        chars.push(Math.random() > 0.5 ? '1' : '0');
      }

      columns.push({
        x,
        y: Math.random() * height * 1.5 - height * 0.5,
        speed: 3.5 + Math.random() * 3.5,
        length,
        chars,
        isEmitter: !!matchingEmitter
      });
    }
  }

  function burstEmitterDrops() {
    columns.forEach((col) => {
      if (col.isEmitter) {
        col.speed = 8 + Math.random() * 6;
      }
    });
  }

  function applyScramble(p) {
    if (p <= 0.005) {
      nodeMap.forEach((origText, node) => {
        if (node.nodeValue !== origText) {
          node.nodeValue = origText;
        }
      });
      return;
    }

    const ratio = Math.min(1, p * 1.8);
    nodeMap.forEach((origText, node) => {
      let scrambled = '';
      for (let i = 0; i < origText.length; i++) {
        const ch = origText[i];
        if (/\s/.test(ch)) {
          scrambled += ch;
        } else if (Math.random() < ratio) {
          scrambled += Math.random() > 0.5 ? '1' : '0';
        } else {
          scrambled += ch;
        }
      }
      node.nodeValue = scrambled;
    });

    const typedEl = document.getElementById('typedText');
    if (typedEl && typedEl.textContent && typedEl.textContent.length > 0) {
      let sc = '';
      for (const ch of typedEl.textContent) {
        if (/\s/.test(ch)) sc += ch;
        else if (Math.random() < ratio) sc += Math.random() > 0.5 ? '1' : '0';
        else sc += ch;
      }
      typedEl.textContent = sc;
    }
  }

  function applyElementStyles(p) {
    if (p <= 0.005) {
      if (heroContent) {
        heroContent.style.opacity = '';
        heroContent.style.transform = '';
        heroContent.style.filter = '';
        heroContent.style.pointerEvents = '';
      }
      if (scrollIndicator) {
        scrollIndicator.style.opacity = '';
        scrollIndicator.style.transform = '';
        scrollIndicator.style.pointerEvents = '';
      }
      heroEl.classList.remove('matrix-active');
      return;
    }

    heroEl.classList.add('matrix-active');

    const opacity = Math.max(0, 1 - p * 1.25);
    const translateY = p * 24;
    const glowAlpha = Math.sin(p * Math.PI) * 0.7;
    const glow =
      glowAlpha > 0.02
        ? `drop-shadow(0 0 ${glowAlpha * 12}px rgba(59, 206, 126, ${glowAlpha}))`
        : '';

    if (heroContent) {
      heroContent.style.opacity = opacity.toFixed(3);
      heroContent.style.transform = `translateY(${translateY.toFixed(1)}px)`;
      heroContent.style.filter = glow;
      heroContent.style.pointerEvents = p > 0.25 ? 'none' : '';
    }

    if (scrollIndicator) {
      scrollIndicator.style.opacity = opacity.toFixed(3);
      scrollIndicator.style.transform = `translateX(-50%) translateY(${translateY.toFixed(1)}px)`;
      scrollIndicator.style.pointerEvents = p > 0.25 ? 'none' : '';
    }
  }

  function render(now) {
    ctx.clearRect(0, 0, width, height);

    // 1. Calculate button dissolve progress if active
    if (buttonDissolving) {
      const elapsed = now - buttonStartTime;
      const t = Math.min(1, elapsed / BUTTON_DISSOLVE_DURATION);
      buttonProgress = 1 - Math.pow(1 - t, 3);
      if (t >= 1) {
        buttonDissolving = false;
      }
    }

    // 2. Dissolution progress for hero UI elements
    const targetProgress = Math.max(scrollProgress, buttonProgress);
    currentVisualProgress += (targetProgress - currentVisualProgress) * 0.09;
    if (Math.abs(targetProgress - currentVisualProgress) < 0.003) {
      currentVisualProgress = targetProgress;
    }

    applyScramble(currentVisualProgress);
    applyElementStyles(currentVisualProgress);

    // 3. United Matrix Rain Rendering
    // Calculate smooth fade after the main page:
    // Main screen: rich alpha (~0.24) with glowing heads (~0.40)
    // Smooth transition between scrollY 80px and 700px:
    const heroHeight = window.innerHeight;
    const scrollY = window.scrollY;
    const fadeT = Math.min(1, Math.max(0, (scrollY - 80) / (heroHeight * 0.75)));
    // Smoothstep easing for the fade
    const smoothFade = fadeT * fadeT * (3 - 2 * fadeT);

    const baseAlpha = 0.24 - smoothFade * 0.165; // transitions smoothly from 0.24 to ~0.075
    const headAlpha = 0.40 - smoothFade * 0.26;  // transitions smoothly from 0.40 to ~0.14

    ctx.font = `${FONT_SIZE}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';

    for (let c = 0; c < columns.length; c++) {
      const col = columns[c];
      col.y += col.speed;

      // Random digit mutation for matrix flicker
      for (let k = 0; k < col.length; k++) {
        if (Math.random() < 0.1) {
          col.chars[k] = Math.random() > 0.5 ? '1' : '0';
        }
      }

      // If hero burst is active, enhance emitter columns on main screen
      const isEmitterActive = col.isEmitter && currentVisualProgress > 0.05 && smoothFade < 0.5;
      const colAlpha = isEmitterActive ? Math.min(0.45, baseAlpha * 1.5) : baseAlpha;
      const colHeadAlpha = isEmitterActive ? 0.65 : headAlpha;

      const headY = col.y;
      for (let i = 0; i < col.length; i++) {
        const charY = headY - i * FONT_SIZE;
        if (charY < 0 || charY > height + FONT_SIZE) continue;

        const char = col.chars[i];
        const fade = (col.length - i) / col.length;
        const charAlpha = fade * colAlpha;

        if (i === 0) {
          // Glowing head character
          if (isEmitterActive) {
            ctx.save();
            ctx.shadowColor = '#3bce7e';
            ctx.shadowBlur = 10;
            ctx.fillStyle = `rgba(240, 255, 244, ${colHeadAlpha})`;
            ctx.fillText(char, col.x, charY);
            ctx.restore();
          } else {
            ctx.fillStyle = `rgba(211, 249, 224, ${colHeadAlpha})`;
            ctx.fillText(char, col.x, charY);
          }
        } else if (i <= 3) {
          ctx.fillStyle = `rgba(59, 206, 126, ${charAlpha})`;
          ctx.fillText(char, col.x, charY);
        } else {
          ctx.fillStyle = `rgba(10, 153, 82, ${charAlpha * 0.7})`;
          ctx.fillText(char, col.x, charY);
        }
      }

      // Continuous drop looping without cuts or seams
      if (col.y - col.length * FONT_SIZE > height) {
        col.y = Math.random() * -80;
        col.speed = 3.5 + Math.random() * 3.5;
      }
    }

    requestAnimationFrame(render);
  }

  function triggerButtonDissolve() {
    buttonDissolving = true;
    buttonStartTime = performance.now();
    buttonProgress = 0.08;
    burstEmitterDrops();
  }
  window.triggerHeroMatrixBurst = triggerButtonDissolve;

  function onScroll() {
    const scrollY = window.scrollY;
    if (scrollY <= 5) {
      buttonDissolving = false;
      buttonProgress = 0;
      scrollProgress = 0;
    } else {
      scrollProgress = Math.min(1, scrollY / SCROLL_THRESHOLD);
    }
  }

  ctaButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      triggerButtonDissolve();
    });
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    resizeCanvas();
    if (currentVisualProgress <= 0.005) {
      recordOriginalTexts();
    }
  });

  recordOriginalTexts();
  resizeCanvas();
  requestAnimationFrame(render);
})();


/* ============================================
   PROJECT GALLERY / SLIDE VIEWER
   ============================================ */
document.querySelectorAll('.project-gallery').forEach((gallery) => {
  const mainImg = gallery.querySelector('.project-gallery__img');
  const counterEl = gallery.querySelector('.project-gallery__counter');
  const prevBtn = gallery.querySelector('.project-gallery__nav--prev');
  const nextBtn = gallery.querySelector('.project-gallery__nav--next');
  const thumbs = Array.from(gallery.querySelectorAll('.project-gallery__thumb'));

  if (!mainImg || thumbs.length === 0) return;

  let currentIndex = 0;

  function showSlide(index) {
    currentIndex = (index + thumbs.length) % thumbs.length;
    const activeThumb = thumbs[currentIndex];
    const src = activeThumb.getAttribute('data-src');
    const alt = activeThumb.getAttribute('data-alt') || mainImg.alt;

    if (src) mainImg.src = src;
    mainImg.alt = alt;

    thumbs.forEach((t, i) => t.classList.toggle('active', i === currentIndex));
    if (counterEl) {
      counterEl.textContent = `${currentIndex + 1} / ${thumbs.length}`;
    }

    activeThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }

  thumbs.forEach((thumb, index) => {
    thumb.addEventListener('click', () => showSlide(index));
  });

  if (prevBtn) prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));

  const stage = gallery.querySelector('.project-gallery__stage');
  if (stage) {
    let pointerStartX = null;
    let pointerStartTime = 0;

    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.project-gallery__nav')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pointerStartX = e.clientX;
      pointerStartTime = performance.now();
    });

    stage.addEventListener('pointerup', (e) => {
      if (pointerStartX === null) return;
      const dx = e.clientX - pointerStartX;
      const dt = Math.max(1, performance.now() - pointerStartTime);
      const velocity = Math.abs(dx) / dt;
      pointerStartX = null;

      if (Math.abs(dx) >= 40 || (Math.abs(dx) >= 18 && velocity > 0.25)) {
        showSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    });

    stage.addEventListener('pointercancel', () => {
      pointerStartX = null;
    });
  }

  gallery.setAttribute('tabindex', '0');
  gallery.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      showSlide(currentIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      showSlide(currentIndex + 1);
    }
  });
});
