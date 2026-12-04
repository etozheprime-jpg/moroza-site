/* MOROZA — роутинг страниц (?p=...) и их рендер:
 * nuoma · isperkamoji-nuoma · apie-mus · autoparkams · vairuotojams.
 * URL вида https://moroza.lt/?p=nuoma&lang=ru — индексируемые адреса, работают на любом статическом хостинге. */
(function () {
  'use strict';
  const A = window.APP, API = window.API, D = window.MOROZA_DATA;
  const { $, $$, esc } = A;
  const t = (k, v) => window.I18N.t(k, v);
  const view = $('#pageView'), home = $('[data-view="home"]');
  const ROUTES = ['nuoma', 'isperkamoji-nuoma', 'apie-mus', 'autoparkams', 'vairuotojams', 'admin'];
  let current = 'home';

  // ---------- icons ----------
  const P = {
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
    camera: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    chart: 'M3 3v18h18M7 15l4-4 3 3 6-6',
    bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
    taxi: 'M5 17h14M6 17v2M18 17v2M3 13l2-6h14l2 6v4H3zM7 13h.01M17 13h.01',
    globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
    phone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2',
    gift: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
    key: 'M21 2l-2 2M15.5 7.5l3 3L22 7l-3-3M11.4 11.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zM11.4 11.6L15.5 7.5',
    euro: 'M18 7a7 7 0 1 0 0 10M4 10h10M4 14h10',
    doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
    mic: 'M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3zM19 11a7 7 0 0 1-14 0M12 18v4',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z',
    eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'
  };
  const icon = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

  // ---------- building blocks ----------
  const sec = (id, titleKey, inner, cls = '') => `<section class="page-sec ${cls}" id="${id}" data-title-key="${titleKey}"><div class="container">${inner}</div></section>`;
  const hero = (p, ctas = '', extra = '') => `
    <div class="page-hero-copy">
      <p class="eyebrow">${t(p + '.eyebrow')}</p>
      <h1>${esc(t(p + '.title'))}</h1>
      <p class="lead">${esc(t(p + '.lead'))}</p>
      ${ctas ? `<div class="cta-row">${ctas}</div>` : ''}${extra}
    </div>`;
  const cards = (items, cls = 'adv-grid') => `<div class="${cls}">${items.map(([ic, k]) => `
      <article class="card adv">${icon(ic)}<h3>${esc(t(k + 't'))}</h3><p>${esc(t(k))}</p></article>`).join('')}</div>`;
  const steps = pfx => `<ol class="steps">${[1, 2, 3].map(i => `<li><span class="step-n">${i}</span><div><h3>${esc(t(pfx + i + 't'))}</h3><p class="muted">${esc(t(pfx + i))}</p></div></li>`).join('')}</ol>`;
  const faq = pfx => `<div class="faq">${[1, 2, 3].map(i => `<details><summary>${esc(t(pfx + '.q' + i))}</summary><p>${esc(t(pfx + '.a' + i + 'q'))}</p></details>`).join('')}</div>`;
  const h2 = k => `<h2>${esc(t(k))}</h2>`;
  const routeBtn = (route, key, cls = 'btn-primary') => `<a class="btn ${cls} btn-lg" href="?p=${route}" data-route="${route}">${esc(t(key))}</a>`;

  // ---------- catalog (all listings of one deal type) ----------
  const cat = { fuel: '', brand: '', model: '', city: '', max: '', sort: 'price' };
  function catalogShell(deal) {
    const prices = deal === 'rent' ? [150, 200, 250, 300] : [200, 250, 300, 400];
    return `<div class="catalog" data-deal="${deal}">
      <div class="cat-filters">
        <div class="chip-group" role="radiogroup" aria-label="${esc(t('filter.power'))}">
          <button type="button" class="chip" data-cfuel="">${esc(t('filter.all'))}</button>
          ${A.FUELS.map(f => `<button type="button" class="chip" data-cfuel="${f}">${esc(t('power.' + f))}</button>`).join('')}
        </div>
        <div class="cat-selects">
          <select data-cf="brand" aria-label="${esc(t('filter.brand'))}"></select>
          <select data-cf="model" aria-label="${esc(t('filter.model'))}"></select>
          <select data-cf="city" aria-label="${esc(t('filter.city'))}"></select>
          <select data-cf="max" aria-label="${esc(t('filter.maxPrice'))}">
            <option value="">${esc(t('filter.maxPrice'))}: ${esc(t('filter.any'))}</option>
            ${prices.map(p => `<option value="${p}">${esc(t('filter.maxPrice'))} ${p} €${t('unit.week')}</option>`).join('')}
          </select>
          <select data-cf="sort" aria-label="Sort">
            <option value="price">${esc(t('filter.sortPrice'))}</option>
            <option value="new">${esc(t('filter.sortNew'))}</option>
            <option value="year">${esc(t('filter.sortYear'))}</option>
          </select>
          <button class="btn btn-ghost btn-sm" type="button" data-creset>${esc(t('filter.reset'))}</button>
        </div>
      </div>
      <p class="muted small" data-ccount></p>
      <div class="car-grid" data-cgrid></div>
    </div>`;
  }
  function bindCatalog(root) {
    const box = $('.catalog', root); if (!box) return;
    const deal = box.dataset.deal;
    const all = () => API.listings.all().filter(c => c.deal === deal);
    const sel = k => $(`[data-cf="${k}"]`, box);
    function fillSelects() {
      const base = all();
      const brands = [...new Set(base.map(c => c.brand))].sort();
      const models = [...new Set(base.filter(c => !cat.brand || c.brand === cat.brand).map(c => c.model))].sort();
      const cities = [...new Set(base.map(c => c.city))].sort();
      sel('brand').innerHTML = `<option value="">${esc(t('filter.brand'))}</option>` + brands.map(b => `<option>${esc(b)}</option>`).join('');
      sel('model').innerHTML = `<option value="">${esc(t('filter.model'))}</option>` + models.map(m => `<option>${esc(m)}</option>`).join('');
      sel('city').innerHTML = `<option value="">${esc(t('filter.city'))}</option>` + cities.map(c => `<option>${esc(c)}</option>`).join('');
      ['brand', 'model', 'city', 'max', 'sort'].forEach(k => { sel(k).value = cat[k]; if (sel(k).value !== String(cat[k])) cat[k] = sel(k).value; });
      $$('[data-cfuel]', box).forEach(c => c.classList.toggle('active', c.dataset.cfuel === cat.fuel));
    }
    function render() {
      let list = all().filter(c =>
        (!cat.fuel || c.power === cat.fuel) && (!cat.brand || c.brand === cat.brand) && (!cat.model || c.model === cat.model) &&
        (!cat.city || c.city === cat.city) && (!cat.max || c.price <= Number(cat.max)));
      const cmp = { price: (a, b) => a.price - b.price, new: (a, b) => (b.vip - a.vip) || (b.createdAt - a.createdAt), year: (a, b) => b.year - a.year }[cat.sort];
      list.sort(cmp);
      $('[data-cgrid]', box).innerHTML = list.length ? list.map(A.cardHtml).join('') : `<div class="empty">${esc(t('listings.empty'))}</div>`;
      $('[data-ccount]', box).textContent = t('listings.count', { n: list.length });
    }
    box.addEventListener('click', e => {
      const f = e.target.closest('[data-cfuel]');
      if (f) { cat.fuel = f.dataset.cfuel; fillSelects(); render(); return; }
      if (e.target.closest('[data-creset]')) { Object.assign(cat, { fuel: '', brand: '', model: '', city: '', max: '', sort: 'price' }); fillSelects(); render(); return; }
      const c = e.target.closest('[data-car]'); if (c) A.openCar(c.dataset.car);
    });
    box.addEventListener('keydown', e => { const c = e.target.closest('[data-car]'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); A.openCar(c.dataset.car); } });
    box.addEventListener('change', e => {
      const k = e.target.dataset.cf; if (!k) return;
      cat[k] = e.target.value; if (k === 'brand') cat.model = '';
      if (k === 'model' && cat.model && !cat.brand) cat.brand = (all().find(c => c.model === cat.model) || {}).brand || '';
      fillSelects(); render();
    });
    fillSelects(); render();
  }

  // ---------- pages ----------
  const PAGES = {
    'nuoma': () =>
      sec('p-hero', 'nav.rent', hero('rent', '', `<ul class="feat-chips">${['rent.f1', 'rent.f2', 'rent.f3'].map(k => `<li>${icon('shield')}${esc(t(k))}</li>`).join('')}</ul>`), 'page-hero') +
      sec('p-catalog', 'listings.title', catalogShell('rent')),

    'isperkamoji-nuoma': () =>
      sec('p-hero', 'nav.buyout', hero('buyout'), 'page-hero') +
      sec('p-how', 'how.title', h2('how.title') + steps('buyout.s')) +
      sec('p-catalog', 'listings.title', catalogShell('buyout')),

    'apie-mus': () =>
      sec('p-hero', 'nav.about', `<div class="page-hero-copy"><p class="eyebrow">MOROZA</p><h1>${esc(t('aboutp.title'))}</h1><p class="lead">${esc(t('aboutp.lead'))}</p></div>`, 'page-hero') +
      sec('p-story', 'about.title', `<div class="about-grid"><div>${h2('about.title')}<p class="lead">${esc(t('about.p1'))}</p><p>${esc(t('about.p2'))}</p></div>
        <div class="about-cards">${[['heart', 'about.m1'], ['eye', 'about.m2'], ['phone', 'about.m3']].map(([ic, k]) => `<article class="card adv">${icon(ic)}<h3>${esc(t(k + 't'))}</h3><p>${esc(t(k))}</p></article>`).join('')}</div></div>`) +
      sec('p-cta', 'aboutp.cta', `<div class="cta-band card"><h2>${esc(t('aboutp.cta'))}</h2><div class="cta-row">
        <a class="btn btn-primary btn-lg" href="./#contacts" data-route="home" data-anchor="contacts">${esc(t('nav.contacts'))}</a>
        ${routeBtn('vairuotojams', 'nav.forDrivers', 'btn-outline')}${routeBtn('autoparkams', 'nav.forFleets', 'btn-outline')}</div></div>`),

    'autoparkams': () =>
      sec('p-hero', 'nav.forFleets', hero('fp', `<button class="btn btn-primary btn-lg" type="button" data-fleet-signup>${esc(t('fp.cta1'))}</button>
        <a class="btn btn-outline btn-lg" href="#p-plans" data-scroll="p-plans">${esc(t('fp.cta2'))}</a>
        <button class="btn btn-ghost btn-lg" type="button" data-demo="fleet">▶ ${esc(t('demo.open'))}</button>`), 'page-hero') +
      sec('p-adv', 'adv.title', h2('adv.title') + cards([['users', 'fp.a1'], ['shield', 'fp.a2'], ['grid', 'fp.a3'], ['camera', 'fp.a4'], ['chart', 'fp.a5'], ['bell', 'fp.a6']])) +
      sec('p-why', 'why.title', h2('why.title') + cards([['taxi', 'fp.w1'], ['globe', 'fp.w2'], ['phone', 'fp.w3'], ['gift', 'fp.w4']], 'adv-grid four')) +
      sec('p-how', 'how.title', h2('how.title') + steps('fp.s')) +
      sec('p-plans', 'pricing.title', h2('pricing.title') + '<div data-plans-slot></div>') +
      sec('p-faq', 'faq.title', h2('faq.title') + faq('fp')),

    'vairuotojams': () =>
      sec('p-hero', 'nav.forDrivers', hero('dp', routeBtn('nuoma', 'dp.cta1') + routeBtn('isperkamoji-nuoma', 'dp.cta2', 'btn-outline') +
        `<button class="btn btn-ghost btn-lg" type="button" data-demo="driver">▶ ${esc(t('demo.open'))}</button>`), 'page-hero') +
      sec('p-adv', 'adv.title', h2('adv.title') + cards([['shield', 'dp.a1'], ['euro', 'dp.a2'], ['key', 'dp.a3'], ['bell', 'dp.a4'], ['doc', 'dp.a7'], ['gift', 'dp.a6']])) +
      sec('p-why', 'why.title', h2('why.title') + cards([['taxi', 'dp.w1'], ['globe', 'dp.w2'], ['mic', 'dp.w3'], ['phone', 'dp.w4']], 'adv-grid four')) +
      sec('p-how', 'how.title', h2('how.title') + steps('dp.s')) +
      sec('p-faq', 'faq.title', h2('faq.title') + faq('dp') +
        `<div class="cta-row center-row">${routeBtn('nuoma', 'dp.cta1')}${routeBtn('isperkamoji-nuoma', 'dp.cta2', 'btn-outline')}</div>`)
  };

  // Вход в админку: ?p=admin (не показывается в меню)
  PAGES.admin = () => {
    const s = API.auth.session(), isAdmin = s && s.role === 'admin';
    return sec('p-admin', 'admin.loginTitle', `<div class="card admin-login">
      <div class="fleet-logo" style="--c:#1D4ED8;margin:0 auto 14px">A</div>
      <h1>${esc(t('admin.loginTitle'))}</h1><p class="muted">${esc(t('admin.loginText'))}</p>
      <div class="cta-row center-row">${isAdmin
        ? `<button class="btn btn-primary btn-lg" type="button" data-admin-open>${esc(t('admin.open'))}</button>`
        : `<button class="btn btn-primary btn-lg" type="button" data-demo="admin">${esc(t('admin.demo'))}</button>`}</div></div>`, 'page-hero admin-page');
  };

  function renderPage(name) {
    view.innerHTML = PAGES[name]();
    if ($('[data-plans-slot]', view)) A.renderPlans();
    bindCatalog(view);
    A.buildDots($$('.page-sec', view));
  }

  // ---------- router ----------
  function urlFor(name, anchor) {
    const q = new URLSearchParams(location.search);
    if (name === 'home') q.delete('p'); else q.set('p', name);
    const s = q.toString();
    return location.pathname + (s ? '?' + s : '') + (anchor ? '#' + anchor : '');
  }
  function show(name, anchor) {
    current = ROUTES.includes(name) ? name : 'home';
    const isHome = current === 'home';
    home.classList.toggle('hidden', !isHome);
    view.classList.toggle('hidden', isHome);
    if (isHome) A.buildDots($$('section.screen', home)); else renderPage(current);
    $$('#mainNav a').forEach(a => { const on = a.dataset.route === current; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.body.dataset.page = current;
    window.I18N.apply();
    const target = anchor && document.getElementById(anchor);
    if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 30);
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function go(name, anchor) {
    history.pushState({ p: name }, '', urlFor(name, anchor));
    show(name, anchor);
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-route]');
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      $('#mainNav').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false');
      if (window.CABINET && !$('#cabinet').classList.contains('hidden')) window.CABINET.close();
      go(a.dataset.route, a.dataset.anchor);
      return;
    }
    const s = e.target.closest('[data-scroll]');
    if (s) { e.preventDefault(); document.getElementById(s.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' }); return; }
    if (e.target.closest('[data-admin-open]')) { window.CABINET.open(); return; }
    if (e.target.closest('[data-fleet-signup]')) {
      if (API.auth.session()) { API.auth.setRole('fleet'); window.CABINET.open('listings'); }
      else A.requireAuth('fleet');
      return;
    }
    // кнопки «Смотреть авто» у автопарков и «Покупка» в hero работают на главной
    if (current !== 'home' && e.target.closest('[data-fleet], [data-deal-filter]')) go('home');
  }, true);

  addEventListener('popstate', () => { if (location.hash === '#cabinet') return; show(new URLSearchParams(location.search).get('p') || 'home', location.hash.slice(1)); });
  document.addEventListener('langchange', () => { if (current !== 'home') renderPage(current); else A.buildDots($$('section.screen', home)); window.I18N.apply(); });
  document.addEventListener('session', () => { if (current !== 'home') renderPage(current); });

  show(new URLSearchParams(location.search).get('p') || 'home', location.hash.slice(1) || null);
  window.PAGES = { go, show, get current() { return current; } };
})();
