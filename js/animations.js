/**
 * animations.js
 * IntersectionObserver-driven scroll reveal.
 * Attaches .in-view class to .anim-* elements as they enter viewport.
 * All within the 500ms entry animation budget.
 */
(function () {
  'use strict';

  // ── Elements to observe ────────────────────────────────────────
  const ANIM_SELECTORS = '.anim-fade-up, .anim-scale-in, .anim-slide-left, .anim-slide-right';

  // ── Decorate elements ──────────────────────────────────────────
  function decorateSections() {
    // Stats bar items
    document.querySelectorAll('.stat-item').forEach((el, i) => {
      el.classList.add('anim-fade-up', `anim-delay-${i + 1}`);
    });

    // Bento cards
    document.querySelectorAll('.bento-card').forEach((el, i) => {
      el.classList.add('anim-scale-in', `anim-delay-${(i % 4) + 1}`);
    });

    // Pricing cards
    document.querySelectorAll('.pricing-card').forEach((el, i) => {
      el.classList.add('anim-fade-up', `anim-delay-${i + 1}`);
    });

    // Testimonial cards
    document.querySelectorAll('.testimonial-card').forEach((el, i) => {
      el.classList.add('anim-fade-up', `anim-delay-${i + 1}`);
    });

    // Section headers
    document.querySelectorAll('.section-header').forEach((el) => {
      el.classList.add('anim-fade-up');
    });

    // Accordion items (mobile)
    document.querySelectorAll('.accordion-item').forEach((el, i) => {
      el.classList.add('anim-fade-up', `anim-delay-${(i % 4) + 1}`);
    });

    // Workflow strip
    const stripText = document.querySelector('.workflow-strip-text');
    const stripCta  = document.querySelector('.strip-cta');
    stripText?.classList.add('anim-slide-left');
    stripCta?.classList.add('anim-slide-right');

    // Final CTA content
    document.querySelector('.final-cta-content')?.classList.add('anim-fade-up');
  }

  // ── Observe ────────────────────────────────────────────────────
  function initObserver() {
    const els = document.querySelectorAll(ANIM_SELECTORS);
    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    els.forEach((el) => observer.observe(el));
  }

  // ── CTA Canvas (reused from hero logic, lighter version) ──────
  function initCtaCanvas() {
    const canvas = document.getElementById('cta-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let W, H, raf;
    let tick = 0;

    const DOTS = [];
    const COUNT = 60;

    function buildDots() {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
      DOTS.length = 0;
      for (let i = 0; i < COUNT; i++) {
        DOTS.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 1 + Math.random() * 2,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          a: Math.random(),
        });
      }
    }

    function drawCta() {
      ctx.clearRect(0, 0, W, H);
      tick++;
      for (const d of DOTS) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0) d.x = W;
        if (d.x > W) d.x = 0;
        if (d.y < 0) d.y = H;
        if (d.y > H) d.y = 0;

        const alpha = 0.2 + 0.25 * Math.sin(tick * 0.02 + d.a * 10);
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 200, 1, ${alpha})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(drawCta);
    }

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        cancelAnimationFrame(raf);
        buildDots();
        drawCta();
      }, 150);
    }, { passive: true });

    buildDots();
    drawCta();
  }

  // ── Active nav link CSS ────────────────────────────────────────
  // Inject active style (no external dep)
  (function injectActiveNavStyle() {
    const style = document.createElement('style');
    style.textContent = `.nav-link.active { color: var(--color-forsythia); }`;
    document.head.appendChild(style);
  })();

  // ── Run ────────────────────────────────────────────────────────
  decorateSections();
  initObserver();
  initCtaCanvas();

})();
