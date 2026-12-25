(() => {
  'use strict';

  const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const BAG_KEY = 'elixzoro-bag-v1';
  const money = (value) => `₹${Number(value).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>';

  const PRODUCTS = [
    {
      id: 'nocturne', name: "Nocturne '98", cat: 'home', label: 'Home kit', price: 8299, badge: 'New', badgeClass: 'lime', number: '98',
      colorway: 'Midnight / Volt', swatches: ['#111b3c', '#3151ff', '#d7ff3c'],
      bg: '#dfe4ff', base: '#111b3c', base2: '#1b2a5e', trim: '#d7ff3c', pattern: 'geo', line: '#3d5cff', accent: '#4262ff', ink: '#f3efe5', collar: 'crew',
      desc: 'A midnight navy shirt with an electric cobalt weave and a flash of volt at the collar. Built for floodlit nights and late winners.'
    },
    {
      id: 'bianco', name: 'Bianco Retrò', cat: 'retro', label: 'Retro series', price: 8699, badge: 'Retro', badgeClass: 'paper', number: '78',
      colorway: 'Ivory / Wine', swatches: ['#f0e7d6', '#7b1f33', '#cdbb9d'],
      bg: '#e6d3bf', base: '#f0e7d6', base2: '#d8c9ae', trim: '#7b1f33', pattern: 'pinstripe', line: '#c9b592', accent: '#b94856', ink: '#7b1f33', collar: 'retro',
      desc: 'Our take on the classic 70s shirt: warm ivory, fine tonal pinstripes and a deep wine collar. Effortless with denim.'
    },
    {
      id: 'verde', name: "Verde '86", cat: 'home', label: 'Home kit', price: 8299, badge: 'Low stock', badgeClass: 'orange', number: '86',
      colorway: 'Emerald / Gold', swatches: ['#0f5a3c', '#e8c268', '#2b8a61'],
      bg: '#f0d8b8', base: '#0f5a3c', base2: '#0a4830', trim: '#e8c268', pattern: 'diamond', line: '#2f946a', accent: '#1d7a54', ink: '#f2dfae', collar: 'v',
      desc: 'Deep emerald with a tonal diamond weave and warm gold trim. The kind of green that looks even better in real life.'
    },
    {
      id: 'soleil', name: 'Soleil', cat: 'away', label: 'Away kit', price: 7999, badge: '', badgeClass: '', number: '07',
      colorway: 'Burnt orange / Espresso', swatches: ['#e25c22', '#3b2416', '#ffe8c9'],
      bg: '#efe2c7', base: '#e25c22', base2: '#c64714', trim: '#3b2416', pattern: 'pinstripe', line: '#ffe6c5', accent: '#9c3610', ink: '#3b2416', collar: 'v',
      desc: 'Burnt sunset orange cut with cream pinstripes and an espresso collar. Made for away days and long evenings.'
    },
    {
      id: 'azul', name: 'Azul Copa', cat: 'away', label: 'Away kit', price: 7999, badge: 'Fan favourite', badgeClass: '', number: '24',
      colorway: 'Cielo / Navy', swatches: ['#88c8f2', '#132a57', '#f5fbff'],
      bg: '#f2e5cc', base: '#88c8f2', base2: '#5aafe9', trim: '#132a57', pattern: 'wave', line: '#f7fcff', accent: '#3c94d6', ink: '#132a57', collar: 'crew',
      desc: 'Sky blue with hand-painted white waves and a crisp navy collar. Cool, clean and made for the camera.'
    },
    {
      id: 'rosso', name: 'Rosso Classico', cat: 'home', label: 'Home kit', price: 8299, badge: '', badgeClass: '', number: '09',
      colorway: 'Oxblood / Cream', swatches: ['#7a1828', '#efe2cb', '#a12b3d'],
      bg: '#e5d9cb', base: '#7a1828', base2: '#5c101d', trim: '#efe2cb', pattern: 'chevron', line: '#9d2b3e', accent: '#5a0f1b', ink: '#f3e5cf', collar: 'retro',
      desc: 'Oxblood red with a tonal chevron weave and cream trim. Old-school swagger with a modern, sharp cut.'
    },
    {
      id: 'granite', name: 'Granite', cat: 'third', label: 'Third kit', price: 8499, badge: 'Third kit', badgeClass: '', number: '03',
      colorway: 'Stone / Black', swatches: ['#9da5a0', '#171917', '#c9d0ca'],
      bg: '#d7ddd6', base: '#9da5a0', base2: '#7d8681', trim: '#171917', pattern: 'speckle', line: '#e6ebe6', accent: '#5f6863', ink: '#171917', collar: 'crew',
      desc: 'Stone grey with an abstract black speckle and a rugged black collar. The quiet one in the collection that goes with everything.'
    },
    {
      id: 'onyx', name: 'Onyx Gold', cat: 'third', label: 'Third kit', price: 8799, badge: 'Limited', badgeClass: 'lime', number: '19',
      colorway: 'Onyx / Gold', swatches: ['#121311', '#d4a94b', '#2d2e28'],
      bg: '#e7dcc6', base: '#121311', base2: '#272823', trim: '#d4a94b', pattern: 'check', line: '#d4a94b', accent: '#3a372d', ink: '#e3bc60', collar: 'v',
      desc: 'Blacked-out with a fine gold grid and gold trim. Limited to 120 pieces — the after-dark kit.'
    }
  ];

  const INFO = {
    sizes: {
      kicker: 'Help — fit', title: 'Size guide',
      body: `<p>Our kits run in a regular fit. True to size for matchday; size up for a relaxed street fit. Measurements below are for the garment, in inches.</p>
        <table class="info-table"><thead><tr><th>Size</th><th>Chest</th><th>Length</th></tr></thead><tbody>
          <tr><td>XS</td><td>35–37</td><td>26.5</td></tr>
          <tr><td>S</td><td>37–39</td><td>27.5</td></tr>
          <tr><td>M</td><td>39–41</td><td>28.5</td></tr>
          <tr><td>L</td><td>41–44</td><td>29.5</td></tr>
          <tr><td>XL</td><td>44–47</td><td>30.5</td></tr>
          <tr><td>XXL</td><td>47–50</td><td>31.5</td></tr>
        </tbody></table>
        <p>Lay your favourite shirt flat and measure across the chest from armhole to armhole. Between sizes? Go up.</p>
        <div class="info-actions"><button class="btn btn--dark" type="button" data-close-info><span>Got it</span><span class="btn__icon">${CHECK}</span></button></div>`
    },
    shipping: {
      kicker: 'Help — delivery', title: 'Shipping & returns',
      body: `<p>We pack and post every kit from our studio, usually within 1–2 business days.</p>
        <ul class="info-list">
          <li>Free shipping all over India on every order. No minimum.</li>
          <li>Standard tracked delivery: maximum 7–14 business days, depending on destination.</li>
          <li>Tracking details are sent to your email when your parcel leaves us.</li>
          <li>Not the right fit? Return it unworn within 30 days for a full refund.</li>
        </ul>
        <div class="info-actions"><button class="btn btn--dark" type="button" data-close-info><span>Close</span><span class="btn__icon">${CHECK}</span></button></div>`
    },
    care: {
      kicker: 'Help — care', title: 'Care guide',
      body: `<p>Look after your kit and it will look after you for many seasons.</p>
        <ul class="info-list">
          <li>Wash cold, inside out, with similar colours.</li>
          <li>Do not bleach and do not tumble dry.</li>
          <li>Cool iron on the reverse only.</li>
          <li>Dry in the shade to keep the colours deep.</li>
        </ul>
        <div class="info-actions"><button class="btn btn--dark" type="button" data-close-info><span>Close</span><span class="btn__icon">${CHECK}</span></button></div>`
    },
    contact: {
      kicker: 'Help — contact', title: 'Talk to a human',
      body: `<p>Questions about a kit, a size or an order? Email <strong>elixzoro2025@gmail.com</strong> or call <a class="info-link" href="tel:+918777595501"><strong>+91 8777595501</strong></a>. We reply within one business day, Monday to Friday.</p>
        <p>For order updates, add your order number and the email you used at checkout.</p>
        <p class="info-social"><a class="info-social__btn" href="https://www.instagram.com/elixzoro/" target="_blank" rel="noopener" aria-label="Elixzoro on Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg><span>Instagram<small>@elixzoro</small></span></a><a class="info-social__btn" href="https://www.youtube.com/@elixzoro" target="_blank" rel="noopener" aria-label="Elixzoro on YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2l5 2.8-5 2.8z" fill="currentColor" stroke="none"/></svg><span>YouTube<small>@elixzoro</small></span></a></p>`
    },
    checkout: {
      kicker: 'Your bag', title: 'Checkout is not live yet',
      body: `<p>Online checkout is not switched on yet. Your bag is saved on this device, so it will be here when you come back.</p>
        <p>To order now, email <strong>elixzoro2025@gmail.com</strong> with your kit, size and delivery address. We will send a payment link and tracking details.</p>
        <div class="info-actions"><button class="btn btn--dark" type="button" data-reopen-cart><span>Back to bag</span><span class="btn__icon">${ARROW}</span></button></div>`
    }
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const state = { filter: 'all', cart: [], currentProduct: null, selectedSize: null, lastFocus: null, checkoutLive: false, user: null, reviews: [], reviewQuery: '', reviewRating: 'all' };
  let svgUid = 0;
  let toastTimer = 0;

  /* ---------- Jersey illustration ---------- */
  function patternMarkup(p, id) {
    const l = p.line, a = p.accent;
    switch (p.pattern) {
      case 'geo':
        return `<pattern id="${id}" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M23 2L44 23L23 44L2 23Z" fill="none" stroke="${l}" stroke-width="5" opacity=".8"/><rect x="19" y="19" width="8" height="8" fill="${a}"/></pattern>`;
      case 'diamond':
        return `<pattern id="${id}" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M24 0L48 24L24 48L0 24Z" fill="none" stroke="${l}" stroke-width="3" opacity=".85"/><path d="M24 12L36 24L24 36L12 24Z" fill="${a}" opacity=".7"/></pattern>`;
      case 'pinstripe': {
        const narrow = p.cat === 'retro';
        return `<pattern id="${id}" width="${narrow ? 12 : 22}" height="${narrow ? 12 : 22}" patternUnits="userSpaceOnUse"><rect x="0" y="0" width="${narrow ? 2 : 4}" height="22" fill="${l}" opacity="${narrow ? '.7' : '.9'}"/></pattern>`;
      }
      case 'wave':
        return `<pattern id="${id}" width="120" height="96" patternUnits="userSpaceOnUse"><path d="M0 30 C20 4 40 4 60 30 S100 56 120 30" fill="none" stroke="${l}" stroke-width="12" stroke-linecap="round" opacity=".9"/><path d="M0 78 C20 52 40 52 60 78 S100 104 120 78" fill="none" stroke="${l}" stroke-width="6" stroke-linecap="round" opacity=".55"/></pattern>`;
      case 'chevron':
        return `<pattern id="${id}" width="44" height="28" patternUnits="userSpaceOnUse"><path d="M0 22 L22 5 L44 22 M0 36 L22 19 L44 36" fill="none" stroke="${l}" stroke-width="6" opacity=".8"/></pattern>`;
      case 'speckle':
        return `<pattern id="${id}" width="46" height="46" patternUnits="userSpaceOnUse"><circle cx="8" cy="9" r="4.5" fill="${l}" opacity=".9"/><circle cx="30" cy="16" r="3" fill="${a}" opacity=".8"/><circle cx="16" cy="31" r="2.4" fill="${a}"/><path d="M33 32l7 4M36 42l4-3M4 39l5 2" stroke="${l}" stroke-width="3" stroke-linecap="round" opacity=".85"/><circle cx="42" cy="5" r="2" fill="${l}"/></pattern>`;
      case 'check':
        return `<pattern id="${id}" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M0 0H34M0 0V34" fill="none" stroke="${l}" stroke-width="2" opacity=".55"/><path d="M17 17L28 6" stroke="${l}" stroke-width="2" opacity=".35"/></pattern>`;
      default:
        return '';
    }
  }

  function jerseySVG(p) {
    const uid = `j${++svgUid}`;
    const pat = `${uid}p`, grad = `${uid}g`, shade = `${uid}s`, clip = `${uid}c`;
    const isV = p.collar === 'v' || p.collar === 'retro';
    const neckD = isV ? 'M236 96 L320 182 L404 96' : 'M236 96 C262 128 378 128 404 96';
    const body = `${neckD} L492 124 C530 160 586 236 624 286 L520 356 L478 296 L478 628 C420 650 220 650 162 628 L162 296 L120 356 L16 286 C54 236 110 160 148 124 Z`;
    const collar = isV
      ? `<path d="${neckD}" fill="none" stroke="${p.trim}" stroke-width="18" stroke-linejoin="round" stroke-linecap="round"/><path d="M241 101 L320 173 L399 101" fill="none" stroke="${p.accent}" stroke-width="5" stroke-linejoin="round" opacity=".45"/>`
      : `<path d="${neckD}" fill="none" stroke="${p.trim}" stroke-width="20" stroke-linecap="round"/><path d="M245 100 C269 123 371 123 395 100" fill="none" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" opacity=".4"/>`;
    const retroFlaps = p.collar === 'retro'
      ? `<path d="M236 94 L304 158 L294 174 L218 118 Z" fill="${p.base2}" stroke="${p.trim}" stroke-width="4" stroke-linejoin="round"/><path d="M404 94 L336 158 L346 174 L422 118 Z" fill="${p.base2}" stroke="${p.trim}" stroke-width="4" stroke-linejoin="round"/>`
      : '';
    return `<svg viewBox="0 0 640 720" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${grad}" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="${p.base}"/><stop offset="1" stop-color="${p.base2}"/></linearGradient>
        <linearGradient id="${shade}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".16" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset=".84" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
        ${patternMarkup(p, pat)}
        <clipPath id="${clip}"><path d="${body}"/></clipPath>
      </defs>
      <ellipse cx="320" cy="672" rx="186" ry="17" fill="#000" opacity=".16"/>
      <path d="${body}" fill="url(#${grad})"/>
      <g clip-path="url(#${clip})">
        <rect x="0" y="0" width="640" height="720" fill="url(#${pat})"/>
        <rect x="0" y="0" width="640" height="720" fill="url(#${shade})"/>
        <path d="M206 178 C220 300 204 468 216 612" fill="none" stroke="#000" stroke-width="10" opacity=".12"/>
        <path d="M434 190 C424 320 440 480 430 610" fill="none" stroke="#000" stroke-width="10" opacity=".12"/>
        <path d="M178 306 C210 322 244 320 268 308" fill="none" stroke="#fff" stroke-width="6" opacity=".13" stroke-linecap="round"/>
        <path d="M462 306 C430 322 396 320 372 308" fill="none" stroke="#fff" stroke-width="6" opacity=".13" stroke-linecap="round"/>
        <path d="M320 500 C310 535 306 580 310 620" fill="none" stroke="#000" stroke-width="8" opacity=".09"/>
        <path d="M170 620 C226 640 414 640 470 620" fill="none" stroke="${p.trim}" stroke-width="3" opacity=".4"/>
      </g>
      ${collar}${retroFlaps}
      <path d="M16 286 L120 356" fill="none" stroke="${p.trim}" stroke-width="19"/>
      <path d="M624 286 L520 356" fill="none" stroke="${p.trim}" stroke-width="19"/>
      <path d="M41 274 L130 327" fill="none" stroke="${p.accent}" stroke-width="4" opacity=".45"/>
      <path d="M599 274 L510 327" fill="none" stroke="${p.accent}" stroke-width="4" opacity=".45"/>
      <text x="392" y="250" text-anchor="end" font-family="Archivo, Arial, sans-serif" font-size="11" font-weight="750" letter-spacing="1.5" fill="${p.ink}" opacity=".9">ELIXZORO</text>
      <circle cx="407" cy="245" r="6" fill="${p.ink}" opacity=".95"/>
      <text x="320" y="456" text-anchor="middle" font-family="Archivo, Arial, sans-serif" font-size="136" font-weight="820" font-stretch="118%" letter-spacing="-5" fill="${p.ink}" opacity=".94">${p.number}</text>
      <rect x="166" y="612" width="28" height="15" rx="2" fill="${p.trim}"/>
      <rect x="170" y="617" width="20" height="2" fill="${p.accent}" opacity=".8"/>
      <rect x="170" y="621" width="13" height="2" fill="${p.accent}" opacity=".8"/>
    </svg>`;
  }

  /* ---------- Rendering ---------- */
  function renderProducts() {
    $('#product-grid').innerHTML = PRODUCTS.map((p, i) => {
      const no = String(i + 1).padStart(2, '0');
      const badge = p.badge ? `<span class="product-card__badge${p.badgeClass ? ` product-card__badge--${p.badgeClass}` : ''}">${p.badge}</span>` : '';
      const dots = p.swatches.map((c) => `<span class="swatch-dot" style="background:${c}"></span>`).join('');
      return `<article class="product-card reveal" data-cat="${p.cat}" data-id="${p.id}" style="--tint:${p.bg};--i:${i % 4}">
        <div class="product-card__media">
          <span class="product-card__index" aria-hidden="true">${no}</span>
          ${badge}
          <div class="product-card__art" aria-hidden="true">${jerseySVG(p)}</div>
          <button class="quick-add" type="button" data-open-product="${p.id}" aria-label="Add ${p.name} to bag">Quick add <span aria-hidden="true">+</span></button>
        </div>
        <div class="product-card__info">
          <div class="product-card__meta"><span>${p.label}</span><span>No. ${no}</span></div>
          <h3 class="product-card__name"><button type="button" data-open-product="${p.id}">${p.name}</button></h3>
          <div class="product-card__foot"><span class="swatches" aria-hidden="true">${dots}</span><span class="product-card__price">${money(p.price)}</span></div>
          <p class="product-card__color">${p.colorway}</p>
        </div>
      </article>`;
    }).join('');
  }

  function renderStaticArt() {
    const hero = $('#hero-art');
    const standard = $('#standard-art');
    if (hero) hero.innerHTML = jerseySVG(PRODUCTS[0]);
    if (standard) standard.innerHTML = jerseySVG(PRODUCTS.find((p) => p.id === 'verde'));
  }

  function initReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- Overlay control ---------- */
  const OVERLAYS = ['info-modal', 'cart-drawer', 'product-modal', 'mobile-menu', 'auth-modal', 'search-modal'];
  const anyOpen = () => OVERLAYS.some((id) => !document.getElementById(id).hidden);
  const syncLock = () => document.documentElement.classList.toggle('is-locked', anyOpen());

  function hideAll() {
    OVERLAYS.forEach((id) => { document.getElementById(id).hidden = true; });
    const menuBtn = $('[data-open-menu]');
    if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Open menu'); }
    syncLock();
  }

  function rememberTrigger(trigger) {
    if (!anyOpen()) state.lastFocus = trigger || document.activeElement;
  }

  function show(id, focusSelector) {
    const el = document.getElementById(id);
    el.hidden = false;
    syncLock();
    requestAnimationFrame(() => {
      const target = el.querySelector(focusSelector) || el.querySelector('button, [href], input');
      if (target) target.focus({ preventScroll: true });
    });
  }

  function closeOverlay(id, keepFocus = false) {
    const el = document.getElementById(id);
    if (!el || el.hidden) return;
    el.hidden = true;
    if (id === 'mobile-menu') {
      const menuBtn = $('[data-open-menu]');
      if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Open menu'); }
    }
    syncLock();
    if (!keepFocus && !anyOpen()) {
      const target = state.lastFocus;
      state.lastFocus = null;
      if (target && target.isConnected && typeof target.focus === 'function') target.focus({ preventScroll: true });
    }
  }

  function openMenu(trigger) {
    rememberTrigger(trigger);
    hideAll();
    const menu = $('#mobile-menu');
    const menuBtn = $('[data-open-menu]');
    if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.setAttribute('aria-label', 'Close menu'); }
    show('mobile-menu', '.mobile-menu .icon-btn');
  }

  /* ---------- Cart ---------- */
  function loadCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(BAG_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter((item) => item && PRODUCTS.some((p) => p.id === item.id) && SIZES.includes(item.size))
        .map((item) => ({ id: item.id, size: item.size, qty: Math.max(1, Math.min(10, Math.floor(Number(item.qty) || 1))) }));
    } catch (error) { return []; }
  }
  function saveCart() { try { localStorage.setItem(BAG_KEY, JSON.stringify(state.cart)); } catch (error) { /* storage can be blocked */ } }
  const getProduct = (id) => PRODUCTS.find((p) => p.id === id);
  const cartCount = () => state.cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = () => state.cart.reduce((sum, item) => sum + getProduct(item.id).price * item.qty, 0);

  function addToCart(id, size, qty = 1) {
    const existing = state.cart.find((item) => item.id === id && item.size === size);
    if (existing) existing.qty = Math.min(10, existing.qty + qty);
    else state.cart.push({ id, size, qty: Math.min(10, qty) });
    saveCart();
    updateCartUI();
  }

  function updateCartUI() {
    const count = cartCount();
    $$('[data-cart-count]').forEach((el) => { el.textContent = String(count); });
    const label = $('#cart-count-label');
    if (label) label.textContent = `(${count})`;
    renderCart();
  }

  function renderCart() {
    const itemsEl = $('#cart-items');
    const shipEl = $('#drawer-ship');
    const footEl = $('#cart-foot');
    if (!itemsEl) return;
    if (!state.cart.length) {
      shipEl.hidden = true;
      footEl.hidden = true;
      itemsEl.innerHTML = `<div class="cart-empty">
        <div class="cart-empty__art" aria-hidden="true">${STAR}</div>
        <h3>Your bag is empty.</h3>
        <p>The good stuff is waiting. Pick a kit and make it yours.</p>
        <button class="btn btn--dark" type="button" data-cart-action="shop"><span>Shop the collection</span><span class="btn__icon" aria-hidden="true">${ARROW}</span></button>
      </div>`;
      return;
    }
    shipEl.hidden = false;
    footEl.hidden = false;
    const subtotal = cartSubtotal();
    shipEl.innerHTML = `<p class="ship-free"><span aria-hidden="true">●</span> Free shipping all over India</p>`;
    itemsEl.innerHTML = state.cart.map((item) => {
      const p = getProduct(item.id);
      const key = `${item.id}|${item.size}`;
      return `<div class="cart-item" data-key="${key}">
        <div class="cart-item__art" style="--tint:${p.bg}" aria-hidden="true">${jerseySVG(p)}</div>
        <div class="cart-item__info">
          <div class="cart-item__top"><h3 class="cart-item__name">${p.name}</h3><span class="cart-item__price">${money(p.price * item.qty)}</span></div>
          <p class="cart-item__meta">${p.label} · Size ${item.size}</p>
          <div class="cart-item__actions">
            <div class="qty" role="group" aria-label="Quantity for ${p.name}, size ${item.size}">
              <button type="button" data-cart-action="dec" data-id="${p.id}" data-size="${item.size}" aria-label="Decrease quantity of ${p.name}, size ${item.size}">−</button>
              <span aria-live="polite">${item.qty}</span>
              <button type="button" data-cart-action="inc" data-id="${p.id}" data-size="${item.size}" aria-label="Increase quantity of ${p.name}, size ${item.size}">+</button>
            </div>
            <button class="cart-item__remove" type="button" data-cart-action="remove" data-id="${p.id}" data-size="${item.size}">Remove</button>
          </div>
        </div>
      </div>`;
    }).join('');
    footEl.innerHTML = `<div class="drawer__total"><span>Subtotal</span><strong>${money(subtotal)}</strong></div>
      <p class="drawer__note">Free shipping all over India on every order. Every kit is packed in a recycled mailer. Billing address is collected at checkout.</p>
      <button class="drawer__checkout" type="button" data-checkout><span data-checkout-label>Checkout</span><span class="drawer__checkout-icon" aria-hidden="true">${ARROW}</span></button>
      <p class="drawer__secure">Secure checkout by Stripe · Cards and wallets</p>`;
  }

  function openCart(trigger) {
    rememberTrigger(trigger);
    hideAll();
    updateCartUI();
    show('cart-drawer', '.drawer__head .icon-btn');
  }

  /* ---------- Product modal ---------- */
  function openProduct(id, trigger) {
    const product = getProduct(id);
    if (!product) return;
    rememberTrigger(trigger);
    hideAll();
    state.currentProduct = product;
    state.selectedSize = null;
    const index = PRODUCTS.indexOf(product) + 1;
    const no = String(index).padStart(2, '0');
    const art = $('#pm-art');
    art.style.setProperty('--tint', product.bg);
    art.innerHTML = `<span class="product-modal__art-index" aria-hidden="true">No. ${no}</span>${jerseySVG(product)}`;
    const badge = product.badge ? `<span class="pm-badge${product.badgeClass ? ` pm-badge--${product.badgeClass}` : ''}">${product.badge}</span>` : '';
    const dots = product.swatches.map((c) => `<span class="swatch-dot" style="background:${c}"></span>`).join('');
    const sizes = SIZES.map((s) => `<button class="size-btn" type="button" data-size="${s}" aria-pressed="false">${s}</button>`).join('');
    const content = $('#pm-content');
    content.innerHTML = `<div class="pm-top"><span class="pm-label">${product.label} · No. ${no}</span>${badge}</div>
      <h2 class="pm-title" id="pm-title">${product.name}</h2>
      <div class="pm-price-row"><span class="pm-price">${money(product.price)}</span><span class="pm-rating"><span class="stars" aria-hidden="true">★★★★★</span> 4.9 <span>(${98 + index * 17} reviews)</span></span></div>
      <p class="pm-desc">${product.desc}</p>
      <div class="pm-colors"><span class="pm-colors-label">Colourway</span><span class="pm-swatches swatches" aria-hidden="true">${dots}</span><span class="pm-color-name">${product.colorway}</span></div>
      <div class="pm-size-head"><h3 id="pm-size-label">Select a size</h3><button type="button" data-info="sizes">Size guide</button></div>
      <div class="pm-sizes" role="group" aria-labelledby="pm-size-label">${sizes}</div>
      <button class="pm-add" type="button" id="pm-add" disabled><span id="pm-add-label">Select a size</span><span class="pm-add-icon" aria-hidden="true">${PLUS}</span></button>
      <div class="pm-perks"><span>${CHECK} Free shipping all over India</span><span>${CHECK} 30-day returns</span><span>${CHECK} Ships in 48 hours</span></div>
      <div class="pm-details">
        <details open><summary>Fabric &amp; fit</summary><div class="pm-details-body"><p>190 GSM recycled jacquard with four-way stretch. Ribbed collar and cuffs, twin-needle hems and a woven hem tag.</p><p>Regular fit, true to size. Size up for a looser street fit. Model wears a size M.</p></div></details>
        <details><summary>Care</summary><div class="pm-details-body"><p>Wash cold inside out with similar colours. Do not bleach or tumble dry. Cool iron on the reverse. Dry in the shade.</p></div></details>
        <details><summary>Shipping &amp; returns</summary><div class="pm-details-body"><p>Orders leave our studio in 1–2 business days. Free shipping all over India on every order. 30-day returns on unworn kits.</p></div></details>
      </div>`;

    content.querySelectorAll('.size-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedSize = btn.dataset.size;
        content.querySelectorAll('.size-btn').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-pressed', String(on));
        });
        const addBtn = $('#pm-add');
        addBtn.disabled = false;
        $('#pm-add-label').textContent = `Add to bag — ${money(product.price)}`;
        $('#pm-size-label').textContent = `Size — ${state.selectedSize}`;
      });
    });

    $('#pm-add').addEventListener('click', () => {
      if (!state.selectedSize) return;
      addToCart(product.id, state.selectedSize);
      openCart();
    });

    show('product-modal', '.modal__close');
  }

  /* ---------- Info modal ---------- */
  function openInfo(key, trigger) {
    const entry = INFO[key] || INFO.contact;
    rememberTrigger(trigger);
    hideAll();
    if (key === 'checkout') state.lastFocus = $('.bag-btn');
    $('#info-content').innerHTML = `<p class="eyebrow"><span>●</span> ${entry.kicker}</p>
      <h2 class="info-title" id="info-title">${entry.title}</h2>
      <div class="info-body">${entry.body}</div>`;
    show('info-modal', '.info-modal .modal__close');
  }

  /* ---------- Jersey search ---------- */
  function renderSearch(query) {
    const results = $('#search-results');
    if (!results) return;
    const q = String(query || '').trim().toLowerCase();
    const hits = PRODUCTS.filter((p) => !q || [p.name, p.label, p.colorway, p.cat, p.number].join(' ').toLowerCase().includes(q));
    if (!hits.length) {
      results.innerHTML = '<p class="search-empty">No jersey matches your search. Try a colour or a kit name.</p>';
      return;
    }
    results.innerHTML = hits.map((p) => `<button class="search-result" type="button" data-open-product="${p.id}" style="--tint:${p.bg}">
        <span class="search-result__art" aria-hidden="true">${jerseySVG(p)}</span>
        <span class="search-result__copy"><strong>${p.name}</strong><small>${p.label} · ${p.colorway}</small></span>
        <span class="search-result__price">${money(p.price)}</span>
      </button>`).join('');
  }

  function openSearch(trigger) {
    rememberTrigger(trigger);
    hideAll();
    const input = $('#jersey-search');
    if (input) input.value = '';
    renderSearch('');
    show('search-modal', '#jersey-search');
  }

  /* ---------- Filters ---------- */
  function applyFilter(filter) {
    state.filter = filter;
    let visible = 0;
    $$('.filter').forEach((btn) => {
      const on = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    $$('.product-card').forEach((card) => {
      const show = filter === 'all' || card.dataset.cat === filter;
      card.hidden = !show;
      if (show) { visible += 1; card.classList.add('is-visible'); }
    });
    const count = $('#result-count');
    if (count) count.textContent = `${visible} ${visible === 1 ? 'kit' : 'kits'}`;
  }

  /* ---------- Checkout (Stripe) ---------- */
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  async function startCheckout(btn) {
    if (!state.checkoutLive) { openInfo('checkout', btn); return; }
    if (btn.dataset.busy === '1') return;
    btn.dataset.busy = '1';
    btn.disabled = true;
    btn.classList.add('is-busy');
    const label = btn.querySelector('[data-checkout-label]');
    const oldLabel = label ? label.textContent : 'Checkout';
    if (label) label.textContent = 'Opening secure checkout…';
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: state.cart })
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503 || data.error === 'not_configured') {
        state.checkoutLive = false;
        openInfo('checkout', btn);
        return;
      }
      if (!res.ok || !data.url) throw new Error(data.message || 'Checkout could not start. Please try again.');
      window.location.assign(data.url);
      return;
    } catch (error) {
      showToast(error.message || 'Checkout could not start. Please try again.');
    }
    btn.dataset.busy = '';
    btn.disabled = false;
    btn.classList.remove('is-busy');
    if (label) label.textContent = oldLabel;
  }

  async function handleCheckoutReturn() {
    const params = new URLSearchParams(window.location.search);
    const result = params.get('checkout');
    if (!result) return;
    const sessionId = params.get('session_id');
    window.history.replaceState({}, '', window.location.pathname + window.location.hash);
    if (result === 'cancelled') { showToast('Checkout cancelled. Your bag is still saved.'); return; }
    if (result !== 'success') return;
    let paid = null;
    let order = null;
    if (sessionId) {
      try {
        const res = await fetch(`/api/checkout/complete?session_id=${encodeURIComponent(sessionId)}`);
        const data = await res.json().catch(() => ({}));
        if (res.ok) { paid = data.paid; order = data; }
      } catch (error) { /* fall back to the generic confirmation below */ }
    }
    const confirmed = paid === true || (paid === null && state.checkoutLive);
    if (confirmed) { state.cart = []; saveCart(); updateCartUI(); }
    const body = confirmed
      ? `<p>Your payment went through and your kit is on our packing table. A receipt is on its way to your inbox.</p>
        ${order && order.email ? `<p><strong>Confirmation email:</strong> ${escapeHtml(order.email)}</p>` : ''}
        ${order && typeof order.amount === 'number' ? `<p><strong>Total paid:</strong> ${money(order.amount)} (INR)</p>` : ''}
        <p>We pack and post every order within 1–2 business days. You will get tracking details by email.</p>
        <div class="info-actions"><button class="btn btn--dark" type="button" data-close-info><span>Keep shopping</span><span class="btn__icon">${ARROW}</span></button></div>`
      : `<p>Stripe has not confirmed this payment, so nothing was charged. Your bag is still saved on this device.</p>
        <div class="info-actions"><button class="btn btn--dark" type="button" data-reopen-cart><span>Back to bag</span><span class="btn__icon">${ARROW}</span></button></div>`;
    $('#info-content').innerHTML = `<p class="eyebrow"><span>●</span> ${confirmed ? 'Order' : 'Payment'}</p>
      <h2 class="info-title" id="info-title">${confirmed ? 'Thanks — you’re all set.' : 'Payment not completed'}</h2>
      <div class="info-body">${body}</div>`;
    state.lastFocus = null;
    show('info-modal', '.info-modal .modal__close');
  }

  async function loadConfig() {
    try {
      const res = await fetch('/api/config');
      if (!res.ok) return;
      const cfg = await res.json();
      state.checkoutLive = Boolean(cfg.checkout);
    } catch (error) {
      state.checkoutLive = false;
    }
  }

  /* ---------- Reviews ---------- */
  const initialsOf = (name) => String(name).trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('') || 'EZ';
  const REVIEW_THEMES = ['review--paper', 'review--lime', 'review--ink'];
  const REVIEW_AVATARS = ['review__avatar--orange', 'review__avatar--ink', 'review__avatar--lime'];

  function reviewCard(review, index) {
    const rating = Math.max(1, Math.min(5, Math.floor(Number(review.rating) || 5)));
    const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
    const theme = REVIEW_THEMES[index % 3];
    const avatar = REVIEW_AVATARS[index % 3];
    return `<figure class="review ${theme} reveal is-visible" data-dynamic-review data-rating="${rating}">
        <span class="review__quote" aria-hidden="true">“</span>
        <div class="review__stars" aria-label="${rating} out of 5 stars"><span aria-hidden="true">${stars}</span></div>
        <blockquote>${escapeHtml(review.text)}</blockquote>
        <figcaption>
          <span class="review__avatar ${avatar}" aria-hidden="true">${escapeHtml(initialsOf(review.name))}</span>
          <span><strong>${escapeHtml(review.name)}</strong><small>Customer review</small></span>
        </figcaption>
      </figure>`;
  }

  function applyReviewFilter() {
    const grid = $('#reviews-grid') || $('.reviews__grid');
    if (!grid) return;
    const query = state.reviewQuery.trim().toLowerCase();
    let visible = 0;
    grid.querySelectorAll('.review').forEach((card) => {
      const text = (card.textContent || '').toLowerCase();
      const rating = card.dataset.rating || '0';
      const show = (state.reviewRating === 'all' || rating === state.reviewRating) && (!query || text.includes(query));
      card.hidden = !show;
      if (show) visible += 1;
    });
    const empty = $('#reviews-empty');
    if (empty) empty.hidden = visible > 0;
  }

  function renderReviews() {
    const grid = $('.reviews__grid');
    if (!grid) return;
    grid.querySelectorAll('[data-dynamic-review]').forEach((el) => el.remove());
    if (state.reviews.length) grid.insertAdjacentHTML('afterbegin', state.reviews.map(reviewCard).join(''));
    applyReviewFilter();
  }

  async function loadReviews() {
    try {
      const res = await fetch('/api/reviews');
      if (!res.ok) return;
      const data = await res.json();
      state.reviews = Array.isArray(data.reviews) ? data.reviews : [];
      renderReviews();
    } catch (error) { /* keep the sample reviews */ }
  }

  /* ---------- Accounts ---------- */
  function updateAuthUI() {
    const user = state.user;
    $$('[data-auth-label]').forEach((el) => { el.textContent = user ? user.name.split(/\s+/)[0] : 'Sign in'; });
    $$('[data-open-auth]').forEach((el) => { el.setAttribute('aria-label', user ? `Account: ${user.name}` : 'Sign in or create an account'); });
    const nameInput = $('#review-name');
    if (nameInput && user && !nameInput.value.trim()) nameInput.value = user.name;
  }

  function showAuthTab(tab) {
    const register = tab === 'register';
    $('#login-form').hidden = register;
    $('#register-form').hidden = !register;
    $$('.auth-tab').forEach((btn) => {
      const on = btn.dataset.authTab === tab;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
  }

  function openAuth() {
    hideAll();
    const user = state.user;
    $('#auth-account').hidden = !user;
    $('.auth-tabs').hidden = Boolean(user);
    $('#login-form').hidden = Boolean(user);
    $('#register-form').hidden = true;
    if (user) {
      $('#auth-account-name').textContent = user.name;
      $('#auth-account-email').textContent = user.email;
    } else {
      ['#login-msg', '#register-msg'].forEach((sel) => { const el = $(sel); el.textContent = ''; el.classList.remove('is-error'); });
      showAuthTab('login');
    }
    show('auth-modal', '.auth-modal .modal__close');
  }

  async function loadMe() {
    try {
      const res = await fetch('/api/me');
      if (!res.ok) return;
      const data = await res.json();
      state.user = data.user || null;
      updateAuthUI();
    } catch (error) { /* stay signed out */ }
  }

  /* ---------- Toast ---------- */
  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  /* ---------- Global events ---------- */
  function bindEvents() {
    const grid = $('#product-grid');
    const itemsEl = $('#cart-items');
    const menuBtn = $('[data-open-menu]');

    document.addEventListener('click', (e) => {
      const el = e.target instanceof Element ? e.target : null;
      if (!el) return;
      let hit;
      if ((hit = el.closest('[data-open-product]'))) { openProduct(hit.dataset.openProduct, hit); return; }
      if ((hit = el.closest('[data-open-search]'))) { openSearch(hit); return; }
      if (el.closest('[data-close-search]')) { closeOverlay('search-modal'); return; }
      if ((hit = el.closest('[data-open-cart]'))) { openCart(hit); return; }
      if (el.closest('[data-close-cart]')) { closeOverlay('cart-drawer'); return; }
      if (el.closest('[data-close-product]')) { closeOverlay('product-modal'); return; }
      if (el.closest('[data-close-info]')) { closeOverlay('info-modal'); return; }
      if (el.closest('[data-close-auth]')) { closeOverlay('auth-modal'); return; }
      if (el.closest('[data-close-menu]')) { closeOverlay('mobile-menu'); return; }
      if ((hit = el.closest('[data-open-menu]'))) { openMenu(hit); return; }
      if ((hit = el.closest('[data-open-auth]'))) { openAuth(); return; }
      if ((hit = el.closest('[data-auth-tab]'))) { showAuthTab(hit.dataset.authTab); return; }
      if ((hit = el.closest('[data-info]'))) { openInfo(hit.dataset.info, hit); return; }
      if ((hit = el.closest('[data-checkout]'))) { startCheckout(hit); return; }
      if ((hit = el.closest('[data-reopen-cart]'))) { openCart(hit); return; }
    });

    $$('.filter').forEach((btn) => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));

    const jerseySearch = $('#jersey-search');
    if (jerseySearch) {
      jerseySearch.addEventListener('input', () => renderSearch(jerseySearch.value));
      jerseySearch.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const first = $('#search-results .search-result');
        if (first) first.click();
      });
    }

    const searchInput = $('#review-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.reviewQuery = searchInput.value;
        applyReviewFilter();
      });
    }
    $$('.review-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reviewRating = btn.dataset.reviewRating || 'all';
        $$('.review-pill').forEach((pill) => {
          const on = pill === btn;
          pill.classList.toggle('is-active', on);
          pill.setAttribute('aria-pressed', String(on));
        });
        applyReviewFilter();
      });
    });

    $$('[data-filter-link]').forEach((link) => {
      link.addEventListener('click', () => applyFilter(link.dataset.filterLink || 'all'));
    });

    const mobileNavLinks = $$('.mobile-menu__nav a, .mobile-menu__nav button, .mobile-menu .logo');
    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => {
        closeOverlay('mobile-menu', true);
        state.lastFocus = null;
      });
    });

    itemsEl.addEventListener('click', (e) => {
      const btn = e.target instanceof Element ? e.target.closest('[data-cart-action]') : null;
      if (!btn) return;
      const action = btn.dataset.cartAction;
      if (action === 'shop') {
        closeOverlay('cart-drawer', true);
        state.lastFocus = null;
        const shop = $('#shop');
        if (shop) shop.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
        else window.location.assign('shop.html');
        return;
      }
      const item = state.cart.find((c) => c.id === btn.dataset.id && c.size === btn.dataset.size);
      if (!item) return;
      if (action === 'inc') {
        if (item.qty >= 10) { showToast('Limit is 10 per kit.'); return; }
        item.qty += 1;
      } else if (action === 'dec') {
        item.qty -= 1;
        if (item.qty <= 0) state.cart = state.cart.filter((c) => c !== item);
      } else if (action === 'remove') {
        state.cart = state.cart.filter((c) => c !== item);
        showToast('Removed from your bag.');
      } else { return; }
      saveCart();
      updateCartUI();
      const key = `${btn.dataset.id}|${btn.dataset.size}`;
      let next = null;
      if (action !== 'remove') {
        const row = itemsEl.querySelector(`.cart-item[data-key="${key}"]`);
        next = row ? row.querySelector(`[data-cart-action="${action}"]`) : null;
      }
      if (!next) next = itemsEl.querySelector('button') || $('.drawer__head .icon-btn');
      if (next) next.focus({ preventScroll: true });
    });

    const reviewForm = $('#review-form');
    if (reviewForm) {
      const msg = $('#review-msg');
      const nameInput = $('#review-name');
      const textInput = $('#review-text');
      let sending = false;
      reviewForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (sending) return;
        msg.classList.remove('is-error');
        const name = nameInput.value.trim();
        const ratingEl = reviewForm.querySelector('input[name="rating"]:checked');
        const rating = ratingEl ? Number(ratingEl.value) : 0;
        const text = textInput.value.trim();
        if (name.length < 2) { msg.classList.add('is-error'); msg.textContent = 'Please add your name.'; nameInput.focus(); return; }
        if (!rating) { msg.classList.add('is-error'); msg.textContent = 'Please pick a rating.'; return; }
        if (text.length < 10) { msg.classList.add('is-error'); msg.textContent = 'Please write at least 10 characters.'; textInput.focus(); return; }
        sending = true;
        const submitBtn = reviewForm.querySelector('button[type="submit"]');
        const submitLabel = submitBtn ? submitBtn.querySelector('span') : null;
        const oldLabel = submitLabel ? submitLabel.textContent : '';
        if (submitBtn) submitBtn.disabled = true;
        if (submitLabel) submitLabel.textContent = 'Posting…';
        try {
          const res = await fetch('/api/reviews', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, rating, text })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) throw new Error(data.message || 'Your review could not be posted. Please try again.');
          state.reviews = [data.review].concat(state.reviews);
          renderReviews();
          reviewForm.reset();
          if (state.user) nameInput.value = state.user.name;
          msg.textContent = 'Thanks! Your review is now live above.';
          showToast('Review posted.');
        } catch (error) {
          msg.classList.add('is-error');
          msg.textContent = error.message || 'Your review could not be posted. Please try again.';
        } finally {
          sending = false;
          if (submitBtn) submitBtn.disabled = false;
          if (submitLabel) submitLabel.textContent = oldLabel;
        }
      });
    }

    async function postAuth(url, payload, formEl, msgEl, label) {
      if (formEl.dataset.busy === '1') return false;
      formEl.dataset.busy = '1';
      msgEl.classList.remove('is-error');
      msgEl.textContent = label;
      const submitBtn = formEl.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
        state.user = data.user;
        updateAuthUI();
        msgEl.textContent = '';
        closeOverlay('auth-modal');
        showToast(`${payload.name ? 'Welcome' : 'Welcome back'}, ${state.user.name.split(/\s+/)[0]}.`);
        return true;
      } catch (error) {
        msgEl.classList.add('is-error');
        msgEl.textContent = error.message || 'Something went wrong. Please try again.';
        return false;
      } finally {
        formEl.dataset.busy = '';
        if (submitBtn) submitBtn.disabled = false;
      }
    }

    const loginForm = $('#login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = $('#login-email').value.trim();
        const password = $('#login-password').value;
        const msg = $('#login-msg');
        if (!email || !password) {
          msg.classList.add('is-error');
          msg.textContent = 'Please enter your email and password.';
          return;
        }
        const ok = await postAuth('/api/login', { email, password }, loginForm, msg, 'Signing in…');
        if (ok) $('#login-password').value = '';
      });
    }

    const registerForm = $('#register-form');
    if (registerForm) {
      registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const msg = $('#register-msg');
        const name = $('#reg-name').value.trim();
        const email = $('#reg-email').value.trim();
        const password = $('#reg-password').value;
        if (name.length < 2) { msg.classList.add('is-error'); msg.textContent = 'Please enter your name.'; return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.classList.add('is-error'); msg.textContent = 'Please enter a valid email address.'; return; }
        if (password.length < 8) { msg.classList.add('is-error'); msg.textContent = 'Your password must have at least 8 characters.'; return; }
        const ok = await postAuth('/api/register', { name, email, password }, registerForm, msg, 'Creating your account…');
        if (ok) registerForm.reset();
      });
    }

    const logoutBtn = $('#logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        try { await fetch('/api/logout', { method: 'POST' }); } catch (error) { /* clear the screen state anyway */ }
        state.user = null;
        updateAuthUI();
        closeOverlay('auth-modal');
        showToast('You are signed out.');
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const top = OVERLAYS.find((id) => !document.getElementById(id).hidden);
        if (top) { e.preventDefault(); closeOverlay(top); }
        return;
      }
      if (e.key !== 'Tab') return;
      const open = OVERLAYS.map((id) => document.getElementById(id)).find((el) => !el.hidden);
      if (!open) return;
      const focusables = Array.from(open.querySelectorAll('button:not([disabled]), [href], input, summary, [tabindex]:not([tabindex="-1"])'))
        .filter((node) => node.getClientRects().length > 0);
      if (!focusables.length) { e.preventDefault(); return; }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !open.contains(active))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (active === last || !open.contains(active))) { e.preventDefault(); first.focus(); }
    });

    window.addEventListener('scroll', () => {
      const header = $('#site-header');
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    }, { passive: true });

    if (menuBtn) {
      window.addEventListener('resize', () => {
        if (window.innerWidth > 940 && !$('#mobile-menu').hidden) closeOverlay('mobile-menu', true);
      });
    }
  }

  /* ---------- Boot ---------- */
  function init() {
    state.cart = loadCart();
    renderProducts();
    renderStaticArt();
    initReveal();
    const startFilter = new URLSearchParams(window.location.search).get('filter');
    if (startFilter && $$('.filter').some((btn) => btn.dataset.filter === startFilter)) applyFilter(startFilter);
    updateCartUI();
    bindEvents();
    updateAuthUI();
    loadMe();
    loadReviews();
    const header = $('#site-header');
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    loadConfig().then(handleCheckoutReturn);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
