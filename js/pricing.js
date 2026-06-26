/**
 * pricing.js
 * Matrix-driven pricing with performance-isolated currency/billing switching.
 *
 * CONSTRAINT COMPLIANCE:
 * - Price updates mutate ONLY the .price-symbol and .price-amount text nodes
 *   inside each card — no DOM restructure, no parent re-render, no layout paint.
 * - CSS `contain: content` on price nodes prevents paint propagation.
 * - State is fully local; no global re-renders triggered.
 */
(function () {
  'use strict';

  // ── Price Configuration Matrix ─────────────────────────────────
  // Base prices in USD/mo
  const PRICE_MATRIX = {
    starter:    { usd: 29,  eur: 27,  inr: 2399  },
    pro:        { usd: 89,  eur: 82,  inr: 7399  },
    enterprise: { usd: 299, eur: 275, inr: 24999 },
  };

  // Annual discount multiplier: 0.8 = 20% off
  const ANNUAL_MULTIPLIER = 0.8;

  // Currency display config
  const CURRENCY_CONFIG = {
    usd: { symbol: '$',  locale: 'en-US' },
    eur: { symbol: '€',  locale: 'de-DE' },
    inr: { symbol: '₹',  locale: 'en-IN' },
  };

  // ── Local State (isolated, never triggers parent re-renders) ───
  let currentCurrency = 'usd';
  let currentBilling  = 'monthly';

  // ── DOM refs cached once ───────────────────────────────────────
  const cards = document.querySelectorAll('.pricing-card[data-tier]');

  // Map tier → { symbolEl, amountEl }
  const priceRefs = new Map();

  cards.forEach((card) => {
    const tier      = card.dataset.tier;
    const symbolEl  = card.querySelector('[data-price-symbol]');
    const amountEl  = card.querySelector('[data-price-amount]');
    if (symbolEl && amountEl) {
      priceRefs.set(tier, { symbolEl, amountEl, card });
    }
  });

  // ── Compute price ──────────────────────────────────────────────
  function computePrice(tier, currency, billing) {
    const base  = PRICE_MATRIX[tier][currency];
    const price = billing === 'annual'
      ? Math.round(base * ANNUAL_MULTIPLIER)
      : base;
    return price;
  }

  // ── Format number for locale ───────────────────────────────────
  function formatNumber(value, currency) {
    const { locale } = CURRENCY_CONFIG[currency];
    return value.toLocaleString(locale);
  }

  // ── Update a single card's price nodes (text-only mutation) ───
  function updateCardPrice(tier) {
    const refs = priceRefs.get(tier);
    if (!refs) return;

    const price    = computePrice(tier, currentCurrency, currentBilling);
    const { symbol } = CURRENCY_CONFIG[currentCurrency];

    // Trigger micro-fade via class (CSS handles it, no JS animation overhead)
    refs.card.classList.add('price-updating');

    // Mutate ONLY the text nodes — no innerHTML assignment on parents
    refs.symbolEl.textContent = symbol;
    refs.amountEl.textContent = formatNumber(price, currentCurrency);

    // Remove class after animation frame (single rAF — no setTimeout thrash)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        refs.card.classList.remove('price-updating');
      });
    });
  }

  // ── Update all cards ───────────────────────────────────────────
  function updateAllPrices() {
    priceRefs.forEach((_, tier) => updateCardPrice(tier));
  }

  // ── Billing toggle ─────────────────────────────────────────────
  const billingBtns = document.querySelectorAll('.billing-btn');

  billingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const billing = btn.dataset.billing;
      if (billing === currentBilling) return;

      currentBilling = billing;

      // Update button states — classList only, no re-render
      billingBtns.forEach((b) => {
        const isActive = b.dataset.billing === billing;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      updateAllPrices();
    });
  });

  // ── Currency selector ──────────────────────────────────────────
  const currencyBtns = document.querySelectorAll('.currency-btn');

  currencyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const currency = btn.dataset.currency;
      if (currency === currentCurrency) return;

      currentCurrency = currency;

      // Update button states — classList only
      currencyBtns.forEach((b) => {
        const isActive = b.dataset.currency === currency;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      updateAllPrices();
    });
  });

  // ── Keyboard accessibility for buttons ────────────────────────
  [billingBtns, currencyBtns].forEach((group) => {
    group.forEach((btn, i, arr) => {
      btn.addEventListener('keydown', (e) => {
        let target = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          target = arr[(i + 1) % arr.length];
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          target = arr[(i - 1 + arr.length) % arr.length];
        }
        if (target) {
          target.focus();
          target.click();
        }
      });
    });
  });

  // ── Initial render ─────────────────────────────────────────────
  updateAllPrices();

})();
