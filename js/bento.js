/**
 * bento.js
 * Adaptive Bento ↔ Accordion with State Persistence Lock.
 *
 * CONSTRAINT COMPLIANCE:
 * - Desktop hover/focus on bento card index [X] persists to accordion panel [X]
 *   when viewport crosses the 768px breakpoint — and vice versa.
 * - Accordion panel height uses CSS `height` transition (300-400ms ease-in-out).
 * - No global re-renders; state is a single integer (activeIndex).
 * - Accordion DOM is generated programmatically from the same data array
 *   so a single source of truth drives both views.
 */
(function () {
  'use strict';

  const MOBILE_BP = 768; // px — must match CSS

  // ── Feature Data ───────────────────────────────────────────────
  const FEATURES = [
    {
      index: 0,
      title: 'Infinite Visual Canvas',
      body:  'Drag-and-drop workflow composer with real-time collaborative editing. Build multi-agent pipelines across unlimited node depth with zero latency canvas rendering.',
      tag:   'canvas · nodes · agents',
      icon:  `<svg width="24" height="24" viewBox="0 0 32 32" fill="none"><rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="18" y="2" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="2" y="18" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="18" y="18" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.5"/><line x1="14" y1="8" x2="18" y2="8" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2"/><line x1="8" y1="14" x2="8" y2="18" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2"/></svg>`,
    },
    {
      index: 1,
      title: 'Autonomous Execution',
      body:  'Self-healing agents that monitor, retry, and escalate failures automatically. Deploy once—Armory handles the rest with enterprise-grade reliability.',
      tag:   'self-healing · retry · escalate',
      icon:  `<svg width="24" height="24" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="10" stroke="currentColor" stroke-width="1.5"/><path d="M12 16l3 3 5-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="16" r="14" stroke="currentColor" stroke-width="0.5" stroke-dasharray="3 3"/></svg>`,
    },
    {
      index: 2,
      title: 'Product Statistics',
      body:  'Granular real-time dashboards tracking agent throughput, latency p99, cost-per-action, and ROI—at every layer of your automation stack.',
      tag:   'analytics · dashboards · ROI',
      icon:  `<svg width="24" height="24" viewBox="0 0 32 32" fill="none"><rect x="4" y="20" width="5" height="8" rx="1" fill="currentColor" opacity="0.4"/><rect x="13" y="14" width="5" height="14" rx="1" fill="currentColor" opacity="0.7"/><rect x="22" y="8" width="5" height="20" rx="1" fill="currentColor"/><path d="M6 12l8-6 8 4 6-5" stroke="#FFC801" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    },
    {
      index: 3,
      title: 'Data Intelligence',
      body:  'Unified semantic layer across structured, unstructured, and streaming sources. Query any data with a single natural-language interface.',
      tag:   'ETL · streams · semantic',
      icon:  `<svg width="24" height="24" viewBox="0 0 28 28" fill="none"><ellipse cx="14" cy="7" rx="10" ry="4" stroke="currentColor" stroke-width="1.5"/><path d="M4 7v7c0 2.2 4.5 4 10 4s10-1.8 10-4V7" stroke="currentColor" stroke-width="1.5"/><path d="M4 14v7c0 2.2 4.5 4 10 4s10-1.8 10-4v-7" stroke="currentColor" stroke-width="1.5"/></svg>`,
    },
    {
      index: 4,
      title: 'API Mesh Layer',
      body:  'Connect 500+ integrations with zero-config auth bridging. REST, GraphQL, webhooks—Armory normalizes them all into a single execution graph.',
      tag:   'REST · GraphQL · webhooks',
      icon:  `<svg width="24" height="24" viewBox="0 0 28 28" fill="none"><polyline points="4,10 10,4 16,10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="10" y1="4" x2="10" y2="18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><polyline points="12,18 18,24 24,18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="18" y1="24" x2="18" y2="10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    },
  ];

  // ── State ─────────────────────────────────────────────────────
  let activeIndex = -1; // -1 = none active

  // ── DOM Refs ──────────────────────────────────────────────────
  const bentoGrid      = document.getElementById('bento-grid');
  const bentoAccordion = document.getElementById('bento-accordion');
  const bentoDOMCards  = bentoGrid
    ? Array.from(bentoGrid.querySelectorAll('.bento-card[data-index]'))
    : [];

  // ── Accordion Builder ─────────────────────────────────────────
  function buildAccordion() {
    if (!bentoAccordion) return;

    FEATURES.forEach((feat) => {
      const item = document.createElement('div');
      item.className    = 'accordion-item';
      item.dataset.index = feat.index;

      item.innerHTML = `
        <button
          class="accordion-trigger"
          aria-expanded="false"
          aria-controls="accordion-panel-${feat.index}"
          id="accordion-trigger-${feat.index}"
        >
          <span class="accordion-trigger-left">
            <span class="accordion-icon-wrap" aria-hidden="true">${feat.icon}</span>
            <span class="accordion-trigger-title">${feat.title}</span>
          </span>
          <svg class="accordion-chevron" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M5 7.5l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <div
          class="accordion-panel"
          id="accordion-panel-${feat.index}"
          role="region"
          aria-labelledby="accordion-trigger-${feat.index}"
        >
          <div class="accordion-panel-inner">
            <p class="accordion-body">${feat.body}</p>
            <span class="accordion-tag font-mono">${feat.tag}</span>
          </div>
        </div>
      `;

      // Bind trigger
      const trigger = item.querySelector('.accordion-trigger');
      trigger.addEventListener('click', () => toggleAccordion(feat.index));

      // Keyboard: arrow navigation
      trigger.addEventListener('keydown', (e) => {
        const triggers = Array.from(bentoAccordion.querySelectorAll('.accordion-trigger'));
        const idx = triggers.indexOf(trigger);
        if (e.key === 'ArrowDown' && idx < triggers.length - 1) {
          triggers[idx + 1].focus();
        } else if (e.key === 'ArrowUp' && idx > 0) {
          triggers[idx - 1].focus();
        }
      });

      bentoAccordion.appendChild(item);
    });
  }

  // ── Open accordion panel ───────────────────────────────────────
  function openAccordionAt(index, animate = true) {
    const item    = bentoAccordion?.querySelector(`.accordion-item[data-index="${index}"]`);
    const panel   = item?.querySelector('.accordion-panel');
    const inner   = item?.querySelector('.accordion-panel-inner');
    const trigger = item?.querySelector('.accordion-trigger');
    if (!item || !panel || !inner) return;

    item.classList.add('active');
    trigger?.setAttribute('aria-expanded', 'true');

    if (animate) {
      panel.style.height = inner.offsetHeight + 'px';
    } else {
      panel.style.transition = 'none';
      panel.style.height     = inner.offsetHeight + 'px';
      // Re-enable transition after next paint
      requestAnimationFrame(() => {
        panel.style.transition = '';
      });
    }
  }

  // ── Close accordion panel ──────────────────────────────────────
  function closeAccordionAt(index) {
    const item    = bentoAccordion?.querySelector(`.accordion-item[data-index="${index}"]`);
    const panel   = item?.querySelector('.accordion-panel');
    const trigger = item?.querySelector('.accordion-trigger');
    if (!item || !panel) return;

    item.classList.remove('active');
    trigger?.setAttribute('aria-expanded', 'false');
    panel.style.height = '0';
  }

  // ── Toggle accordion ───────────────────────────────────────────
  function toggleAccordion(index) {
    const prev = activeIndex;
    const next = (prev === index) ? -1 : index;

    // Close previous
    if (prev !== -1) closeAccordionAt(prev);

    // Open next
    if (next !== -1) openAccordionAt(next);

    setActiveState(next);
  }

  // ── Set unified active state ───────────────────────────────────
  function setActiveState(index) {
    activeIndex = index;

    // Sync bento grid cards
    bentoDOMCards.forEach((card) => {
      const ci = parseInt(card.dataset.index, 10);
      card.classList.toggle('active', ci === index);
    });
  }

  // ── Bento card hover/click handlers ──────────────────────────
  function bindBentoCards() {
    bentoDOMCards.forEach((card) => {
      const ci = parseInt(card.dataset.index, 10);

      card.addEventListener('mouseenter', () => {
        setActiveState(ci);
      });

      card.addEventListener('mouseleave', () => {
        setActiveState(-1);
      });

      card.addEventListener('focus', () => {
        setActiveState(ci);
      });

      card.addEventListener('blur', () => {
        setActiveState(-1);
      });

      card.addEventListener('click', () => {
        const next = (activeIndex === ci) ? -1 : ci;
        setActiveState(next);
      });
    });
  }

  // ── Breakpoint state persistence ─────────────────────────────
  // When crossing 768px, transfer activeIndex between views.
  let lastIsMobile = window.innerWidth <= MOBILE_BP;

  function onResize() {
    const isMobile = window.innerWidth <= MOBILE_BP;
    if (isMobile === lastIsMobile) return;

    lastIsMobile = isMobile;
    const savedIndex = activeIndex;

    if (isMobile) {
      // Crossed into mobile: open accordion at savedIndex if valid
      if (savedIndex >= 0) {
        // Close all first
        FEATURES.forEach((f) => closeAccordionAt(f.index));
        openAccordionAt(savedIndex, false); // no animation on transfer
        setActiveState(savedIndex);
      }
    } else {
      // Crossed into desktop: sync bento grid card
      FEATURES.forEach((f) => closeAccordionAt(f.index));
      setActiveState(savedIndex);
    }
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(onResize, 80);
  }, { passive: true });

  // ── Init ───────────────────────────────────────────────────────
  buildAccordion();
  bindBentoCards();

})();
