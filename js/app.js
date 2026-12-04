/* MOROZA — основное приложение: навигация, каталог, автопарки, тарифы, авторизация, cookies, PWA, SEO. */
(function () {
  'use strict';
  const { t } = window.I18N;
  const D = window.MOROZA_DATA;
  const API = window.API;

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const locale = () => ({ lt: 'lt-LT', ru: 'ru-RU', en: 'en-GB' }[window.I18N.lang]);
  const num = n => new Intl.NumberFormat(locale()).format(n);
  const money = n => new Intl.NumberFormat(locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
  const fmtDate = s => s ? new Date(s).toLocaleDateString(locale(), { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
  const daysTo = s => Math.ceil((new Date(s) - new Date(new Date().toDateString())) / 864e5);

  let toastTimer;
  function toast(msg, ms = 3200) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  }

  function priceLabel(c) {
    // цена в виде литовского номерного знака
    const plate = `<span class="plate" aria-label="${esc(money(c.price))}"><i aria-hidden="true">LT</i><strong>${money(c.price)}</strong></span>`;
    if (c.deal === 'sale') return plate;
    return plate + `<small>${t('unit.week')}</small>`;
  }

  const POWER_COLOR = { e: 'var(--car-e)', pe: 'var(--car-pe)', peg: 'var(--car-peg)' };
  const FUELS = ['pe', 'peg', 'e'];
  function carSvg(body, power) {
    const c = POWER_COLOR[power] || '#F8FAFC';
    const shapes = {
      sedan: 'M20 78 L34 62 Q44 50 62 48 L104 44 Q122 44 138 56 L160 66 L196 70 Q214 72 216 84 L216 92 L20 92 Z',
      hatch: 'M20 80 L36 60 Q48 46 70 44 L120 42 Q142 42 156 58 L176 70 L200 74 Q214 76 214 86 L214 92 L20 92 Z',
      suv: 'M18 76 L30 52 Q38 38 60 36 L142 34 Q158 34 168 48 L182 64 L204 68 Q218 70 218 84 L218 92 L18 92 Z',
      van: 'M18 80 L24 50 Q30 32 56 30 L150 28 Q170 28 182 44 L198 66 L208 70 Q218 74 218 86 L218 92 L18 92 Z'
    };
    const win = {
      sedan: 'M66 54 L102 51 Q116 51 128 60 L134 64 L58 64 Z',
      hatch: 'M70 52 L118 50 Q134 50 146 60 L150 64 L58 64 Z',
      suv: 'M60 44 L140 42 Q152 42 160 52 L166 62 L48 62 Z',
      van: 'M50 38 L148 36 Q164 36 174 48 L184 62 L38 62 Z'
    };
    return `<svg viewBox="0 0 236 112" aria-hidden="true">
      <ellipse cx="118" cy="100" rx="100" ry="6" fill="var(--car-shade)"/>
      <path d="${shapes[body] || shapes.sedan}" fill="${c}"/>
      <path d="${win[body] || win.sedan}" fill="var(--car-glass)"/>
      <rect x="196" y="76" width="14" height="5" rx="2" fill="#1D4ED8"/>
      <circle cx="60" cy="92" r="14" fill="#0A0D12"/><circle cx="60" cy="92" r="6" fill="#64748B"/>
      <circle cx="178" cy="92" r="14" fill="#0A0D12"/><circle cx="178" cy="92" r="6" fill="#64748B"/>
      ${power === 'e' ? '<path d="M112 66 l-6 12 h6 l-3 10 10-14 h-6 l3-8z" fill="#fff"/>' : ''}
    </svg>`;
  }

  // ---------- modals ----------
  function openModal(id) {
    const m = document.getElementById('modal-' + id);
    if (!m) return;
    if (typeof m.showModal === 'function') { if (!m.open) m.showModal(); } else m.setAttribute('open', '');
    m.dispatchEvent(new Event('opened'));
  }
  function closeModal(id) { const m = document.getElementById('modal-' + id); if (m && m.open) m.close(); }
  $$('dialog.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m) m.close(); }));

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-open]');
    if (!b) return;
    const id = b.dataset.open;
    if (id === 'auth') { setAuthTab(b.dataset.authMode || 'login'); openModal('auth'); }
    else if (id === 'cookies-settings') showCookieBanner(true);
    else openModal(id);
  });

  // ---------- language ----------
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => window.I18N.setLang(b.dataset.lang)));

  // ---------- header ----------
  const burger = $('#burger'), nav = $('#mainNav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });

  // ---------- section indicator (right-center) ----------
  let sections = [];
  const dots = $('#sectionDots');
  function buildDots(list) {
    if (list) sections = list;
    io.disconnect();
    dots.classList.toggle('hidden', sections.length < 2);
    dots.innerHTML = sections.map(s => `<a href="#${s.id}" data-target="${s.id}" aria-label="${esc(t(s.dataset.titleKey))}"><span>${esc(t(s.dataset.titleKey))}</span></a>`).join('');
    sections.forEach(s => io.observe(s));
  }
  dots.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    e.preventDefault();
    document.getElementById(a.dataset.target).scrollIntoView({ behavior: 'smooth' });
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      $$('a', dots).forEach(a => a.classList.toggle('active', a.dataset.target === en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  // ---------- listings ----------
  const state = { deal: 'all', brand: '', model: '', power: '', sort: 'new' };
  const fBrand = $('#fBrand'), fModel = $('#fModel'), fPower = $('#fPower'), fSort = $('#fSort');

  function fillBrandModel() {
    const keepB = fBrand.value, keepM = fModel.value;
    fBrand.innerHTML = `<option value="">${esc(t('filter.brand'))}</option>` + Object.keys(D.CATALOG).map(b => `<option>${b}</option>`).join('');
    fBrand.value = keepB;
    const models = keepB ? D.CATALOG[keepB] : Object.values(D.CATALOG).flat();
    fModel.innerHTML = `<option value="">${esc(t('filter.model'))}</option>` + models.map(m => `<option>${m}</option>`).join('');
    fModel.value = models.includes(keepM) ? keepM : '';
    const keepP = fPower.value;
    fPower.innerHTML = `<option value="">${esc(t('filter.power'))}</option>` + FUELS.map(f => `<option value="${f}">${esc(t('power.' + f))}</option>`).join('');
    fPower.value = keepP;
  }

  function filtered() {
    let list = API.listings.all().filter(c =>
      (state.deal === 'all' || c.deal === state.deal) &&
      (!state.brand || c.brand === state.brand) &&
      (!state.model || c.model === state.model) &&
      (!state.power || c.power === state.power));
    const cmp = {
      new: (a, b) => (b.vip - a.vip) || (b.createdAt - a.createdAt),
      price: (a, b) => (a.deal === 'sale') - (b.deal === 'sale') || a.price - b.price,
      year: (a, b) => b.year - a.year
    }[state.sort];
    return list.sort(cmp);
  }

  function cardHtml(c) {
    return `<article class="car-card${c.vip ? ' vip' : ''}" data-car="${esc(c.id)}" tabindex="0" role="button" aria-label="${esc(c.brand + ' ' + c.model + ' ' + c.year)}">
      <div class="car-visual">${carSvg(c.body, c.power)}
        <div class="tags">${c.vip ? '<span class="tag tag-vip">VIP</span>' : ''}<span class="tag tag-white">${esc(t('deal.' + c.deal))}</span><span class="tag tag-blue">${esc(t('power.' + c.power))}</span></div>
      </div>
      <div class="car-body">
        <h3>${esc(c.brand)} ${esc(c.model)}</h3>
        <div class="car-meta"><span>${c.year}</span><span>${num(c.mileage)} ${t('unit.km')}</span><span>${esc(c.city)}</span></div>
        <span class="status status-${c.status}">${esc(t('status.' + c.status))}</span>
        <div class="car-price">${priceLabel(c)}</div>
      </div>
    </article>`;
  }

  function renderListings() {
    const list = filtered();
    $('#listingStrip').innerHTML = list.length ? list.map(cardHtml).join('') : `<div class="empty">${esc(t('listings.empty'))}</div>`;
    $('#listingCount').textContent = t('listings.count', { n: list.length });
    updateOffersLd(list);
  }

  function setDeal(deal) {
    state.deal = deal;
    $$('.chip[data-deal]').forEach(c => { c.classList.toggle('active', c.dataset.deal === deal); c.setAttribute('aria-checked', String(c.dataset.deal === deal)); });
    renderListings();
  }
  $$('.chip[data-deal]').forEach(c => c.addEventListener('click', () => setDeal(c.dataset.deal)));
  fBrand.addEventListener('change', () => { state.brand = fBrand.value; state.model = ''; fillBrandModel(); renderListings(); });
  fModel.addEventListener('change', () => {
    state.model = fModel.value;
    if (state.model && !state.brand) { state.brand = Object.keys(D.CATALOG).find(b => D.CATALOG[b].includes(state.model)); fBrand.value = state.brand; fillBrandModel(); fModel.value = state.model; }
    renderListings();
  });
  fPower.addEventListener('change', () => { state.power = fPower.value; renderListings(); });
  fSort.addEventListener('change', () => { state.sort = fSort.value; renderListings(); });
  $('#filters').addEventListener('reset', () => setTimeout(() => {
    Object.assign(state, { brand: '', model: '', power: '', sort: 'new' }); fillBrandModel(); setDeal('all');
  }));
  $$('[data-deal-filter]').forEach(b => b.addEventListener('click', () => setDeal(b.dataset.dealFilter)));
  $$('[data-strip]').forEach(b => b.addEventListener('click', () => {
    const s = $('#listingStrip'); s.scrollBy({ left: Number(b.dataset.strip) * (s.clientWidth * 0.8), behavior: 'smooth' });
  }));
  $('#listingStrip').addEventListener('click', e => { const c = e.target.closest('[data-car]'); if (c) openCar(c.dataset.car); });
  $('#listingStrip').addEventListener('keydown', e => { const c = e.target.closest('[data-car]'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openCar(c.dataset.car); } });

  // ---------- car detail modal ----------
  function openCar(id) {
    const c = API.listings.all().find(x => x.id === id); if (!c) return;
    const fleet = D.FLEETS.find(f => f.id === c.fleetId);
    const logged = Boolean(API.auth.session());
    const m = $('#modal-car');
    const weeks = c.termWeeks || 104;
    m.innerHTML = `
      <form method="dialog" class="modal-close"><button aria-label="Close">✕</button></form>
      <div class="car-detail">
        <div>
          <div class="car-visual" style="border-radius:14px">${carSvg(c.body, c.power)}</div>
          <div class="spec">
            <div><span>${t('car.year')}</span>${c.year}</div>
            <div><span>${t('car.mileage')}</span>${num(c.mileage)} ${t('unit.km')}</div>
            <div><span>${t('car.power')}</span>${esc(t('power.' + c.power))}</div>
            <div><span>${t('car.deal')}</span>${esc(t('deal.' + c.deal))}</div>
            <div><span>${t('car.city')}</span>${esc(c.city)}</div>
            <div><span>${t('car.fleet')}</span>${logged ? esc(fleet ? fleet.name : '—') : '<span class="blurred-contact">Fleet name</span>'}</div>
            ${c.deal !== 'sale' ? `<div><span>${t('car.deposit')}</span>${money(c.deposit)}</div>` : ''}
            ${c.termWeeks ? `<div><span>${t('car.term')}</span>${c.termWeeks} ${t('unit.weeks')}</div>` : ''}
            ${c.kasko ? `<div><span>${t('car.kasko')}</span>${fmtDate(c.kasko)}</div>` : ''}
            ${c.tpvca ? `<div><span>${t('car.tpvca')}</span>${fmtDate(c.tpvca)}</div>` : ''}
            ${c.ta ? `<div><span>${t('car.ta')}</span>${fmtDate(c.ta)}</div>` : ''}
          </div>
        </div>
        <div>
          <p class="eyebrow">${esc(t('deal.' + c.deal))} · ${esc(t('car.platforms'))}</p>
          <h2 id="carTitle">${esc(c.brand)} ${esc(c.model)} ${c.year}</h2>
          <div class="car-price" style="justify-content:flex-start;gap:8px">${priceLabel(c)}</div>
          <span class="status status-${c.status}">${esc(t('status.' + c.status))}</span>
          ${c.deal === 'buyout' ? `
          <div class="calc">
            <strong>${t('car.calc')}</strong>
            <label class="small muted" for="calcWeeks">${t('car.term')}: <b id="calcW">${weeks}</b> ${t('unit.weeks')}</label>
            <input type="range" id="calcWeeks" min="52" max="208" step="4" value="${weeks}">
            <div class="calc-out"><span>${t('car.weekly')}</span><span id="calcPay"></span></div>
            <div class="calc-out muted"><span>${t('car.total')}</span><span id="calcTotal"></span></div>
          </div>` : ''}
          <div class="calc">
            <strong>${t('car.contact')}</strong>
            ${logged ? `<p style="margin:.4em 0 0">${esc(fleet ? fleet.name : '')} · +370 600 0${String(id).replace(/\D/g, '').padStart(4, '0')}</p>`
              : `<p class="small muted" style="margin:.4em 0">${t('car.contactLocked')}</p><p class="blurred-contact">+370 600 00000</p>`}
          </div>
          <div class="cta-row" style="margin:16px 0 0">
            <button class="btn btn-primary" type="button" id="carApply">${t('car.apply')}</button>
            ${!logged ? `<button class="btn btn-outline" type="button" data-open="auth" data-auth-mode="register">${t('nav.register')}</button>` : ''}
          </div>
        </div>
      </div>`;
    if (c.deal === 'buyout') {
      const total0 = c.price * weeks; // общая стоимость выкупа при базовом сроке
      const r = $('#calcWeeks', m);
      const upd = () => {
        const w = Number(r.value);
        // Чем короче срок, тем выше недельный платёж; удорожание 4% годовых за удлинение относительно базового срока
        const total = total0 * (1 + 0.04 * ((w - weeks) / 52));
        $('#calcW', m).textContent = w; $('#calcPay', m).textContent = money(total / w) + ' ' + t('unit.week'); $('#calcTotal', m).textContent = money(total);
      };
      r.addEventListener('input', upd); upd();
    }
    $('#carApply', m).addEventListener('click', async () => {
      if (!requireAuth()) return;
      await API.leads.send(c.id); toast(t('car.applied')); m.close();
    });
    openModal('car');
  }

  // ---------- fleets ----------
  function ratingRing(r, size = 64) {
    const R = size / 2 - 5, C = 2 * Math.PI * R, pct = r / 5;
    return `<svg class="ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-label="★ ${r}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${R}" fill="none" stroke="rgba(248,250,252,.1)" stroke-width="5"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${R}" fill="none" stroke="url(#ringGrad)" stroke-width="5" stroke-linecap="round"
        stroke-dasharray="${(C * pct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
      <text x="50%" y="50%" text-anchor="middle" dominant-baseline="central">${r.toFixed(1)}</text></svg>`;
  }
  const logo = f => `<div class="fleet-logo" style="--c:${f.color}" aria-hidden="true">${esc(f.short)}</div>`;

  function fleetCard(f) {
    return `<article class="fleet-card place-${f.top}">
      <div class="rank-circle" aria-label="#${f.top} ${esc(t('fleets.place'))}">${f.top}</div>
      ${logo(f)}
      <h3>${esc(f.name)}</h3>
      <p class="muted small">${esc(f.city)} · ${f.since}</p>
      <div class="fleet-metrics">
        <div class="metric">${ratingRing(f.rating)}<span>${t('fleets.rating')}</span></div>
        <div class="metric"><div class="circle-num">${f.cars}</div><span>${t('fleets.cars')}</span></div>
        <div class="metric"><div class="circle-num">${f.drivers}</div><span>${t('fleets.drivers')}</span></div>
      </div>
      <button class="btn btn-outline btn-sm w-100" type="button" data-fleet="${f.id}">${t('fleets.view')}</button>
    </article>`;
  }
  function lockedCard(f, i, logged) {
    return `<article class="locked-card" style="--i:${i}" aria-label="${esc(logged ? f.name : t('fleets.hidden'))}">
      <div class="rank-circle sm">${logged ? f.rank : '?'}</div>
      ${logged ? logo(f) : '<div class="fleet-logo ghost" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>'}
      <strong>${logged ? esc(f.name) : esc(t('fleets.secret'))}</strong>
      <span class="small muted">${logged ? `${esc(f.city)} · ★ ${f.rating}` : '███ · ★ █.█'}</span>
      ${logged ? `<button class="link-btn" type="button" data-fleet="${f.id}">${t('fleets.view')}</button>` : ''}
    </article>`;
  }
  function renderFleets() {
    const logged = Boolean(API.auth.session());
    const top = D.FLEETS.filter(f => f.top);
    const order = [2, 1, 3].map(n => top.find(f => f.top === n));
    $('#fleetTop').innerHTML = order.map(fleetCard).join('') +
      '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="ringGrad" x1="0" x2="1"><stop offset="0" stop-color="#1D4ED8"/><stop offset="1" stop-color="#93C5FD"/></linearGradient></defs></svg>';
    const rest = D.FLEETS.filter(f => !f.top).map((f, i) => Object.assign({ rank: i + 4 }, f));
    const half = Math.ceil(rest.length / 2);
    $('#fleetLeft').innerHTML = rest.slice(0, half).map((f, i) => lockedCard(f, i, logged)).join('');
    $('#fleetRight').innerHTML = rest.slice(half).map((f, i) => lockedCard(f, i, logged)).join('');
    $('#fleetArena').classList.toggle('unlocked', logged);
    const btn = $('#fleetUnlockBtn');
    btn.textContent = logged ? t('fleets.allOpen') : t('fleets.unlock');
    btn.disabled = logged;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-fleet]'); if (!b) return;
    const list = API.listings.all().filter(c => c.fleetId === b.dataset.fleet);
    Object.assign(state, { brand: '', model: '', power: '' }); fillBrandModel(); setDeal('all');
    $('#listingStrip').innerHTML = list.map(cardHtml).join('') || `<div class="empty">${esc(t('listings.empty'))}</div>`;
    $('#listingCount').textContent = t('listings.count', { n: list.length });
    $('#listings').scrollIntoView({ behavior: 'smooth' });
  });

  // ---------- plans ----------
  let yearly = false;
  function plansHtml() {
    const cur = API.billing.plan(), logged = Boolean(API.auth.session());
    const toggle = `<div class="bill-toggle" role="group" aria-label="Billing">
        <button type="button" data-bill="m" class="${yearly ? '' : 'active'}">${t('pricing.monthly')}</button>
        <button type="button" data-bill="y" class="${yearly ? 'active' : ''}">${t('pricing.yearly')} <span class="tag tag-ok">${t('pricing.save')}</span></button>
      </div>`;
    const cards = D.PLANS.map(p => {
      const isCur = logged && cur === p.id;
      const monthly = yearly ? Math.round(p.price * 10 / 12) : p.price;
      const cta = isCur ? t('pricing.current') : p.price === 0 ? t('pricing.startFree') : p.trial ? t('pricing.trial') : t('pricing.contact');
      return `<article class="card plan${p.featured ? ' featured' : ''}">
        <div class="plan-head"><h3>${t(p.nameKey)}</h3>${p.featured ? `<span class="tag tag-blue">${t('pricing.popular')}</span>` : ''}</div>
        <p class="muted small">${esc(t(p.descKey))}</p>
        <div class="price">${p.from ? `<small>${t('plan.from')} </small>` : ''}${monthly ? money(monthly) : '0 €'}<small>${t('pricing.month')}</small></div>
        <p class="small muted bill-note">${yearly && p.price ? t('pricing.billedYearly') : '&nbsp;'}</p>
        <ul class="checks sm">${p.features.map(f => `<li>${esc(t(f))}</li>`).join('')}</ul>
        <button class="btn ${p.featured ? 'btn-primary' : 'btn-outline'}" type="button" data-plan="${p.id}" ${isCur ? 'disabled' : ''}>${cta}</button>
      </article>`;
    }).join('');
    return `${toggle}<div class="plans">${cards}</div><p class="center small muted vat-note">${t('pricing.vat')}</p>`;
  }
  function renderPlans() {
    $$('[data-plans-slot]').forEach(el => { el.innerHTML = plansHtml(); });
    $('#plansModalGrid').innerHTML = plansHtml();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-bill]'); if (!b) return;
    yearly = b.dataset.bill === 'y'; renderPlans();
  });
  document.addEventListener('click', async e => {
    const p = e.target.closest('[data-plan]');
    if (p) {
      if (p.dataset.plan === 'ent') { closeModal('plans'); window.CABINET && window.CABINET.close(); if (window.PAGES) window.PAGES.go('home', 'contacts'); return; }
      if (!requireAuth('fleet')) return;
      await API.billing.setPlan(p.dataset.plan);
      const plan = D.PLANS.find(x => x.id === p.dataset.plan);
      toast(t('pricing.activated', { p: t(plan.nameKey) }), 4500);
      closeModal('plans'); renderPlans(); document.dispatchEvent(new Event('billingchange'));
      return;
    }
  });

  // ---------- auth ----------
  let pendingRole = null;
  function setAuthTab(mode) {
    $$('[data-auth-tab]').forEach(b => b.classList.toggle('active', b.dataset.authTab === mode));
    $('#authTitle').textContent = mode === 'register' ? t('nav.register') : t('auth.title');
    $('#rolePick').classList.toggle('hidden', mode !== 'register');
    $('#phoneForm').classList.add('hidden');
  }
  $$('[data-auth-tab]').forEach(b => b.addEventListener('click', () => setAuthTab(b.dataset.authTab)));

  function requireAuth(role) {
    if (API.auth.session()) return true;
    pendingRole = role || null;
    if (role) { const r = $(`#authForm input[name=role][value=${role}]`); if (r) r.checked = true; }
    setAuthTab('register'); openModal('auth'); toast(t('needAuth'));
    return false;
  }

  function onLoggedIn(s) {
    toast(t('auth.welcome'));
    closeModal('auth');
    updateSessionUI();
    document.dispatchEvent(new CustomEvent('session', { detail: s }));
    if (window.CABINET) window.CABINET.open();
  }

  $('#authForm').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try { onLoggedIn(await API.auth.loginEmail(fd.get('email'), pendingRole || fd.get('role'))); }
    catch (err) { toast(t('auth.badEmail')); }
  });
  $('#quickAuthForm').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (fd.get('company')) return; // honeypot
    try { onLoggedIn(await API.auth.loginEmail(fd.get('email'), 'driver')); }
    catch (err) { toast(t('auth.badEmail')); $('#qaEmail').focus(); }
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-provider]'); if (!b) return;
    const p = b.dataset.provider;
    if (p === 'phone') {
      if (!$('#modal-auth').open) { setAuthTab('login'); openModal('auth'); }
      $('#phoneForm').classList.remove('hidden'); $('#phoneForm input').focus(); return;
    }
    toast(t('auth.demoProvider', { p: p === 'apple' ? 'Apple / iCloud' : 'Google' }), 4000);
    const role = $('#authForm input[name=role]:checked')?.value || 'driver';
    onLoggedIn(await API.auth.loginProvider(p, pendingRole || role));
  });
  $('#phoneForm').addEventListener('submit', async e => {
    e.preventDefault();
    const v = new FormData(e.target).get('phone');
    if (!API.isLtPhone(v)) { toast(t('auth.badPhone')); return; }
    const role = $('#authForm input[name=role]:checked')?.value || 'driver';
    onLoggedIn(await API.auth.loginProvider('phone', pendingRole || role));
  });

  function updateSessionUI() {
    const s = API.auth.session();
    $('#btnLogin').classList.toggle('hidden', Boolean(s));
    $('#btnRegister').classList.toggle('hidden', Boolean(s));
    $('#btnCabinet').classList.toggle('hidden', !s);
    renderFleets(); renderPlans();
  }
  $('#btnCabinet').addEventListener('click', () => window.CABINET && window.CABINET.open());

  // ---------- contact form ----------
  $('#contactForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, st = $('.form-status', f), fd = new FormData(f);
    if (fd.get('website')) return; // honeypot
    if (!f.checkValidity() || !API.isEmail(fd.get('email'))) { st.textContent = t('form.invalid'); st.style.color = 'var(--bad)'; return; }
    const payload = { name: String(fd.get('name')).trim().slice(0, 80), email: String(fd.get('email')).trim(), role: fd.get('role'), message: String(fd.get('message')).trim().slice(0, 2000), lang: window.I18N.lang };
    f.querySelector('[type=submit]').disabled = true;
    await API.contact.send(payload);
    st.textContent = t('form.sent'); st.style.color = 'var(--ok)'; f.reset();
    f.querySelector('[type=submit]').disabled = false;
  });

  // ---------- cookies consent ----------
  const CK_KEY = 'consent';
  function getConsent() { return API.LS.get(CK_KEY, null); }
  function applyConsent(c) {
    // Подключайте сторонние скрипты только после согласия (Google Consent Mode v2 / Matomo)
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'consent_update', analytics_storage: c.analytics ? 'granted' : 'denied', ad_storage: c.marketing ? 'granted' : 'denied' });
    if (c.analytics && !window.__analyticsLoaded) { window.__analyticsLoaded = true; /* loadScript('https://plausible.io/js/script.js') */ }
  }
  function saveConsent(c) { c.at = new Date().toISOString(); c.v = 1; API.LS.set(CK_KEY, c); applyConsent(c); $('#cookieBanner').classList.add('hidden'); toast(t('cookies.saved')); }
  function showCookieBanner(withSettings) {
    const c = getConsent() || {};
    $('#ckAnalytics').checked = Boolean(c.analytics); $('#ckMarketing').checked = Boolean(c.marketing);
    $('#cookieOpts').classList.toggle('hidden', !withSettings);
    $('#ckSettings').textContent = withSettings ? t('cookies.save') : t('cookies.settings');
    $('#ckSettings').dataset.mode = withSettings ? 'save' : 'open';
    $('#cookieBanner').classList.remove('hidden');
  }
  $('#ckAccept').addEventListener('click', () => saveConsent({ necessary: true, analytics: true, marketing: true }));
  $('#ckReject').addEventListener('click', () => saveConsent({ necessary: true, analytics: false, marketing: false }));
  $('#ckSettings').addEventListener('click', e => {
    if (e.currentTarget.dataset.mode === 'save') saveConsent({ necessary: true, analytics: $('#ckAnalytics').checked, marketing: $('#ckMarketing').checked });
    else showCookieBanner(true);
  });

  // ---------- PWA ----------
  let deferredPrompt = null;
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const detectOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : /android/i.test(navigator.userAgent) ? 'android' : 'desktop';
  let installOS = detectOS();

  function renderInstall() {
    const steps = {
      ios: [['pwa.ios1', '🧭'], ['pwa.ios2', '⬆️'], ['pwa.ios3', '➕'], ['pwa.ios4', '✅']],
      android: [['pwa.and1', '🌐'], ['pwa.and2', '⋮'], ['pwa.and3', '📲'], ['pwa.and4', '✅']],
      desktop: [['pwa.desk1', '🌐'], ['pwa.desk2', '⊕'], ['pwa.desk3', '✅']]
    }[installOS];
    $('#installSteps').innerHTML = steps.map(([k, ico]) => `<li><span>${esc(t(k))}</span><span class="ico" aria-hidden="true">${ico}</span></li>`).join('') +
      `<p class="small muted" style="margin:4px 0 0">${esc(t('pwa.why'))}</p>`;
    $$('[data-os]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.os === installOS)));
    $('#installNow').classList.toggle('hidden', !deferredPrompt || installOS === 'ios');
  }
  $$('[data-os]').forEach(b => b.addEventListener('click', () => { installOS = b.dataset.os; renderInstall(); }));
  $('#modal-install').addEventListener('opened', renderInstall);
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; renderInstall(); });
  $('#installNow').addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; closeModal('install');
  });
  window.addEventListener('appinstalled', () => toast(t('pwa.installed')));
  window.addEventListener('offline', () => toast(t('pwa.offline')));

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then(reg => {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          nw && nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller && confirm(t('pwa.update'))) {
              nw.postMessage('SKIP_WAITING');
            }
          });
        });
      }).catch(() => {});
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
    });
  }

  // ---------- SEO: Product/Offer JSON-LD ----------
  function updateOffersLd(list) {
    const ld = {
      '@context': 'https://schema.org', '@type': 'ItemList',
      itemListElement: list.slice(0, 20).map((c, i) => ({
        '@type': 'ListItem', position: i + 1,
        item: {
          '@type': 'Product', name: `${c.brand} ${c.model} ${c.year}`, brand: { '@type': 'Brand', name: c.brand },
          category: c.power === 'e' ? 'Electric vehicle' : 'Hybrid vehicle', fuelType: { e: 'Electric', pe: 'Petrol, Electric', peg: 'Petrol, Electric, LPG' }[c.power],
          offers: {
            '@type': 'Offer', priceCurrency: 'EUR', price: c.price,
            availability: c.status === 'available' ? 'https://schema.org/InStock' : 'https://schema.org/LimitedAvailability',
            seller: { '@id': 'https://moroza.lt/#dealer' },
            ...(c.deal !== 'sale' ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: c.price, priceCurrency: 'EUR', unitCode: 'WEE' } } : {})
          }
        }
      }))
    };
    $('#ld-offers').textContent = JSON.stringify(ld);
  }

  // ---------- reviews carousel ----------
  const Reviews = (() => {
    const track = $('#revTrack'), dotsEl = $('#revDots');
    let filter = 'all', idx = 0, timer = null, paused = false;
    const list = () => API.reviews.public().filter(r => filter === 'all' || r.deal === filter);
    const perView = () => innerWidth < 700 ? 1 : innerWidth < 1100 ? 2 : 3;
    const stars = n => '<span class="stars-view" aria-label="' + n + '/5">' + '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i></span>';
    function render() {
      const L = window.I18N.lang;
      track.innerHTML = list().map(r => `<article class="card review">
        <div class="rev-top">${stars(r.rating)}<span class="tag ${r.deal === 'buyout' ? 'tag-white' : 'tag-blue'}">${t(r.deal === 'buyout' ? 'reviews.bought' : 'reviews.rented')}</span></div>
        <blockquote>${esc(r.text[L] || r.text.lt)}</blockquote>
        <footer><div class="avatar" aria-hidden="true">${esc(r.name.slice(0, 1))}</div>
          <div><strong>${esc(r.name)}</strong><span class="small muted">${esc(r.car)} · ${esc(r.city)} · ${t('reviews.with', { n: r.months })}</span></div>
          ${r.demo ? `<span class="demo-tag" title="Demo">${t('reviews.demo')}</span>` : ''}</footer>
      </article>`).join('');
      const pages = Math.max(1, list().length - perView() + 1);
      idx = Math.min(idx, pages - 1);
      dotsEl.innerHTML = Array.from({ length: pages }, (_, i) => `<button type="button" aria-label="${i + 1}" class="${i === idx ? 'active' : ''}" data-revi="${i}"></button>`).join('');
      go(idx, false);
    }
    function go(i, smooth = true) {
      const n = list().length, pages = Math.max(1, n - perView() + 1);
      idx = (i + pages) % pages;
      const card = track.children[idx];
      if (card) track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: smooth ? 'smooth' : 'auto' });
      $$('button', dotsEl).forEach((d, k) => d.classList.toggle('active', k === idx));
    }
    function auto() { clearInterval(timer); timer = setInterval(() => { if (!paused && !document.hidden) go(idx + 1); }, 5000); }
    $$('[data-rev]').forEach(b => b.addEventListener('click', () => { go(idx + Number(b.dataset.rev)); auto(); }));
    dotsEl.addEventListener('click', e => { const b = e.target.closest('[data-revi]'); if (b) { go(Number(b.dataset.revi)); auto(); } });
    $$('[data-revf]').forEach(c => c.addEventListener('click', () => {
      filter = c.dataset.revf; idx = 0;
      $$('[data-revf]').forEach(x => x.classList.toggle('active', x === c)); render();
    }));
    ['pointerenter', 'focusin', 'touchstart'].forEach(ev => track.addEventListener(ev, () => { paused = true; }, { passive: true }));
    ['pointerleave', 'focusout'].forEach(ev => track.addEventListener(ev, () => { paused = false; }));
    track.addEventListener('scroll', () => {
      clearTimeout(track._t);
      track._t = setTimeout(() => {
        const w = track.children[0] ? track.children[0].getBoundingClientRect().width + 16 : 1;
        const i = Math.round(track.scrollLeft / w);
        if (i !== idx) { idx = i; $$('button', dotsEl).forEach((d, k) => d.classList.toggle('active', k === idx)); }
      }, 120);
    }, { passive: true });
    addEventListener('resize', () => render());

    // write a review
    const starsBox = $('#revStars');
    let rating = 5;
    starsBox.insertAdjacentHTML('beforeend', [1, 2, 3, 4, 5].map(n => `<button type="button" data-star="${n}" aria-label="${n}">★</button>`).join(''));
    const paint = () => $$('[data-star]', starsBox).forEach(b => b.classList.toggle('on', Number(b.dataset.star) <= rating));
    starsBox.addEventListener('click', e => { const b = e.target.closest('[data-star]'); if (b) { rating = Number(b.dataset.star); paint(); } });
    paint();
    $('#revWrite').addEventListener('click', () => { if (requireAuth()) openModal('review'); });
    $('#reviewForm').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      if (!String(fd.get('text')).trim() || !String(fd.get('car')).trim()) return;
      const L = window.I18N.lang, txt = String(fd.get('text')).slice(0, 600);
      API.reviews.submit({ name: (API.auth.session().email || '').split('@')[0].slice(0, 20), city: 'Vilnius', deal: fd.get('deal'), car: String(fd.get('car')).slice(0, 60), rating, months: 1,
        text: { [L]: txt, lt: txt } }); // попадает в очередь модерации админки
      e.target.reset(); closeModal('review'); toast(t('reviews.thanks'));
    });
    render(); auto();
    return { render };
  })();

  // ---------- hero video (loop) ----------
  (function heroVideo() {
    const v = $('#heroVideo'); if (!v) return;
    const mobile = matchMedia('(max-width: 700px)').matches;
    v.src = mobile ? v.dataset.srcMobile : v.dataset.srcDesktop;
    v.muted = true; v.loop = true;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const play = () => { if (!reduce) v.play().catch(() => {}); };
    v.addEventListener('canplay', () => v.classList.add('ready'), { once: true });
    // экономим батарею: на паузе, когда экран не виден; при возврате продолжает крутиться
    new IntersectionObserver(([en]) => en.isIntersecting ? play() : v.pause(), { threshold: 0.05 }).observe(v);
    document.addEventListener('visibilitychange', () => document.hidden ? v.pause() : play());
    play();
  })();

  // ---------- demo modes ----------
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-demo]'); if (!b) return;
    API.auth.startDemo(b.dataset.demo);
    updateSessionUI();
    document.dispatchEvent(new CustomEvent('session', { detail: API.auth.session() }));
    window.CABINET && window.CABINET.open();
  });

  // ---------- re-render on language change ----------
  document.addEventListener('langchange', () => {
    buildDots(); fillBrandModel(); renderListings(); renderFleets(); renderPlans(); Reviews.render();
    if ($('#modal-install').open) renderInstall();
  });

  // ---------- theme switcher ----------
  (function themeUI() {
    const btn = $('#themeBtn'), menu = $('#themeMenu');
    const sync = () => {
      const pref = window.THEME.pref;
      $$('[data-theme-set]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.themeSet === pref)));
      const cur = $(`#themeMenu [data-theme-set="${pref}"] svg`);
      if (cur) btn.innerHTML = cur.outerHTML;
    };
    btn.addEventListener('click', e => { e.stopPropagation(); const open = menu.classList.toggle('hidden') === false; btn.setAttribute('aria-expanded', String(open)); });
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-theme-set]');
      if (b) { window.THEME.set(b.dataset.themeSet); }
      if (!e.target.closest('.theme-pick')) { menu.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') menu.classList.add('hidden'); });
    document.addEventListener('themechange', sync);
    sync();
  })();

  // ---------- init ----------
  buildDots($$('[data-view="home"] > section.screen'));
  window.I18N.apply();
  $('#year').textContent = new Date().getFullYear();
  fillBrandModel();
  renderListings();
  updateSessionUI();
  const c = getConsent();
  if (c) applyConsent(c); else setTimeout(() => showCookieBanner(false), 900);
  if (isStandalone() && API.auth.session()) setTimeout(() => window.CABINET && window.CABINET.open(), 300); // запуск с главного экрана — сразу кабинет

  window.APP = { renderFleets, reviewsRender: () => Reviews.render(), $, $$, esc, t, toast, money, num, fmtDate, daysTo, carSvg, cardHtml, FUELS, openModal, closeModal, openCar, requireAuth, renderListings, updateSessionUI, renderPlans, buildDots, ratingRing };
})();
