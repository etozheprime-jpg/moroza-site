/* MOROZA — личные кабинеты «Водитель» / «Автопарк» + сканер документов камерой. */
(function () {
  'use strict';
  const API = window.API, D = window.MOROZA_DATA;
  const A = () => window.APP;
  const t = (k, v) => window.I18N.t(k, v);
  const $ = (s, r = document) => r.querySelector(s);
  const root = $('#cabinet'), view = $('#cabView'), navEl = $('#cabNav');

  const NAV = {
    driver: [['overview', '📊', 'cab.overview'], ['myCar', '🚗', 'cab.myCar'], ['payments', '💶', 'cab.payments'], ['docs', '📄', 'cab.docs'], ['install', '📲', 'cab.install']],
    fleet: [['overview', '📊', 'cab.overview'], ['fleetCars', '🚕', 'cab.fleetCars'], ['compliance', '🛡️', 'cab.compliance'], ['listings', '📢', 'cab.listings'], ['leads', '📨', 'cab.leads'], ['docs', '📄', 'cab.docs'], ['billing', '💳', 'cab.billing'], ['install', '📲', 'cab.install']]
  };
  let role = 'driver', page = 'overview';

  // ---------- deadline status (ok / soon / expired) ----------
  function dl(date) {
    if (!date) return '<span class="muted">—</span>';
    const d = A().daysTo(date);
    const cls = d < 0 ? 'bad' : d <= 30 ? 'warn' : 'ok';
    const label = d < 0 ? t('cab.expired') : d <= 30 ? t('cab.soon') : t('cab.ok');
    const hint = d < 0 ? t('cab.daysAgo', { d: -d }) : t('cab.daysLeft', { d });
    return `<span class="tag tag-${cls}" title="${A().esc(hint)}">${label}</span> <span class="small muted">${A().fmtDate(date)} · ${hint}</span>`;
  }
  const lvl = date => { const d = A().daysTo(date); return d < 0 ? 2 : d <= 30 ? 1 : 0; };

  // ---------- open / close ----------
  function open(p) {
    const s = API.auth.session();
    if (!s) { A().requireAuth(); return; }
    role = s.role || 'driver';
    page = p || 'overview';
    root.classList.remove('hidden'); document.body.classList.add('lock');
    $('#cabEmail').textContent = s.email;
    render();
    if (location.hash !== '#cabinet') history.pushState({ cab: true }, '', location.pathname + location.search + '#cabinet');
  }
  function close() { root.classList.add('hidden'); document.body.classList.remove('lock'); if (location.hash === '#cabinet') history.back(); }
  $('#cabClose').addEventListener('click', close);
  addEventListener('popstate', () => { if (!root.classList.contains('hidden') && location.hash !== '#cabinet') { root.classList.add('hidden'); document.body.classList.remove('lock'); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !root.classList.contains('hidden') && !document.querySelector('dialog[open]')) close(); });
  $('#logoutBtn').addEventListener('click', async () => { await API.auth.logout(); close(); A().updateSessionUI(); });
  root.querySelectorAll('[data-role]').forEach(b => b.addEventListener('click', () => { role = b.dataset.role; API.auth.setRole(role); page = 'overview'; render(); }));
  navEl.addEventListener('click', e => { const b = e.target.closest('[data-page]'); if (b) { page = b.dataset.page; render(); } });

  function render() {
    root.querySelectorAll('[data-role]').forEach(b => b.classList.toggle('active', b.dataset.role === role));
    navEl.innerHTML = NAV[role].map(([id, ico, k]) => `<button type="button" data-page="${id}" class="${id === page ? 'active' : ''}"><span aria-hidden="true">${ico}</span>${t(k)}</button>`).join('');
    const item = NAV[role].find(n => n[0] === page) || NAV[role][0];
    $('#cabTitle').textContent = `${t(role === 'driver' ? 'role.driver' : 'role.fleet')} · ${t(item[2])}`;
    (VIEWS[role + ':' + page] || VIEWS['common:' + page] || VIEWS[role + ':overview'])();
    view.scrollTop = 0;
  }

  const kpi = (label, val, extra = '') => `<div class="card kpi"><span>${label}</span><b>${val}</b>${extra}</div>`;
  const table = (heads, rows) => `<div class="table-wrap"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;

  const VIEWS = {
    // ===== DRIVER =====
    'driver:overview'() {
      const d = D.DRIVER, car = API.listings.all().find(c => c.id === d.carId);
      const pct = Math.round(d.weeksPaid / d.termWeeks * 100);
      const next = d.payments.find(p => p.status === 'due');
      view.innerHTML = `
        <div class="kpis">
          ${kpi(t('cab.weekly'), A().money(d.weekly))}
          ${kpi(t('cab.nextPay'), A().fmtDate(next.date), `<span class="small muted">${A().money(next.amount)}</span>`)}
          ${kpi(t('cab.mileage'), A().num(d.mileageNow) + ' ' + t('unit.km'))}
          ${kpi(t('cab.weeksLeft'), d.termWeeks - d.weeksPaid)}
        </div>
        <div class="card" style="margin-bottom:16px">
          <div style="display:flex;justify-content:space-between"><strong>${car.brand} ${car.model} · ${d.plate}</strong><span>${t('cab.buyoutProgress')}: <b>${pct}%</b></span></div>
          <div class="progress" style="margin-top:10px"><i style="width:${pct}%"></i></div>
        </div>
        <div class="grid-2">
          <div class="card"><h3>${t('cab.compliance')}</h3>
            <p>KASKO: ${dl(d.kasko)}</p><p>TPVCA: ${dl(d.tpvca)}</p><p>TA: ${dl(d.ta)}</p>
            <button class="btn btn-outline btn-sm" type="button" id="notifyBtn">${t('cab.notify')}</button>
          </div>
          <div class="card"><h3>${t('cab.docs')}</h3><p class="muted">${t('benefits.d4')}</p>
            <button class="btn btn-primary" type="button" data-cam>📷 ${t('cab.addDoc')}</button></div>
        </div>`;
      bindCommon();
    },
    'driver:myCar'() {
      const d = D.DRIVER, c = API.listings.all().find(x => x.id === d.carId);
      view.innerHTML = `<div class="grid-2">
        <div class="card"><div class="car-visual" style="border-radius:12px">${A().carSvg(c.body, c.power)}</div>
          <h3 style="margin-top:14px">${c.brand} ${c.model} ${c.year} · ${d.plate}</h3>
          <div class="spec">
            <div><span>${t('car.deal')}</span>${t('deal.' + d.mode)}</div><div><span>${t('car.power')}</span>${t('power.' + c.power)}</div>
            <div><span>${t('cab.mileage')}</span>${A().num(d.mileageNow)} ${t('unit.km')}</div><div><span>+ ${t('cab.mileage')}</span>${A().num(d.mileageNow - d.mileageStart)} ${t('unit.km')}</div>
          </div></div>
        <div class="card"><h3>${t('cab.compliance')}</h3><p>KASKO: ${dl(d.kasko)}</p><p>TPVCA: ${dl(d.tpvca)}</p><p>TA: ${dl(d.ta)}</p>
          <button class="btn btn-primary" type="button" data-cam data-cam-type="ta">📷 ${t('cab.addDoc')}</button></div></div>`;
      bindCommon();
    },
    'driver:payments'() {
      const rows = D.DRIVER.payments.map(p => `<tr><td>${A().fmtDate(p.date)}</td><td>${A().money(p.amount)}</td><td><span class="tag tag-${p.status === 'paid' ? 'ok' : 'warn'}">${t('cab.' + p.status)}</span></td></tr>`);
      view.innerHTML = table([t('cab.date'), t('cab.amount'), t('cab.status')], rows);
    },

    // ===== FLEET =====
    'fleet:overview'() {
      const cars = D.FLEET_CARS;
      const alerts = cars.filter(c => Math.max(lvl(c.kasko), lvl(c.tpvca), lvl(c.ta)) > 0).length;
      const plan = D.PLANS.find(p => p.id === API.billing.plan());
      const s = API.listings.slots();
      view.innerHTML = `<div class="kpis">
          ${kpi(t('cab.total'), cars.length)}
          ${kpi(t('cab.onLine'), cars.filter(c => c.status === 'onLine').length)}
          ${kpi(t('cab.alerts'), alerts).replace('<b>', '<b style="color:var(--warn)">')}
          ${kpi(t('cab.plan'), t(plan.nameKey), `<span class="small muted">${s.used} / ${s.total === Infinity ? '∞' : s.total}</span>`)}
        </div>
        <h3>${t('cab.alerts')}</h3>${complianceTable(cars.filter(c => Math.max(lvl(c.kasko), lvl(c.tpvca), lvl(c.ta)) > 0))}
        <div class="row-actions" style="margin-top:16px"><button class="btn btn-primary" type="button" data-cam>📷 ${t('cab.addDoc')}</button><button class="btn btn-outline" type="button" id="notifyBtn">${t('cab.notify')}</button></div>`;
      bindCommon();
    },
    'fleet:fleetCars'() {
      const st = { onLine: 'ok', service: 'warn', free: 'blue' };
      view.innerHTML = table([t('cab.plate'), t('cab.car'), t('cab.driver'), t('cab.status'), 'KASKO', 'TPVCA', 'TA'],
        D.FLEET_CARS.map(c => `<tr><td><b>${c.plate}</b></td><td>${c.car}</td><td>${A().esc(c.driver)}</td><td><span class="tag tag-${st[c.status]}">${t('cab.' + c.status)}</span></td>
          <td>${dot(c.kasko)}</td><td>${dot(c.tpvca)}</td><td>${dot(c.ta)}</td></tr>`));
    },
    'fleet:compliance'() {
      view.innerHTML = complianceTable(D.FLEET_CARS) + `<div class="row-actions" style="margin-top:16px"><button class="btn btn-primary" type="button" data-cam>📷 ${t('cab.addDoc')}</button></div>`;
      bindCommon();
    },
    'fleet:listings'() {
      const s = API.listings.slots();
      const meter = Array.from({ length: D.FREE_SLOTS }, (_, i) => `<i class="${i < Math.min(s.used, D.FREE_SLOTS) ? 'on' : ''}"></i>`).join('');
      const brands = Object.keys(D.CATALOG);
      view.innerHTML = `
        <div class="card" style="margin-bottom:16px">
          <div class="row-actions" style="justify-content:space-between;margin:0">
            <div class="slot-meter">${meter}<span>${t('cab.freeSlots', { u: Math.min(s.used, D.FREE_SLOTS), t: D.FREE_SLOTS })}</span></div>
            <span class="small muted">${t('cab.paidSlots', { n: Math.max(0, s.used - D.FREE_SLOTS) })} · ${t('cab.plan')}: ${t(D.PLANS.find(p => p.id === s.plan).nameKey)}</span>
          </div>
        </div>
        <form class="card listing-form" id="listingForm" style="margin-bottom:18px">
          <label>${t('filter.brand')}<select name="brand" id="lfBrand">${brands.map(b => `<option>${b}</option>`).join('')}</select></label>
          <label>${t('filter.model')}<select name="model" id="lfModel"></select></label>
          <label>${t('car.year')}<input name="year" type="number" min="2010" max="${new Date().getFullYear() + 1}" value="2020" required></label>
          <label>${t('car.deal')}<select name="deal"><option value="rent">${t('deal.rent')}</option><option value="buyout">${t('deal.buyout')}</option><option value="sale">${t('deal.sale')}</option></select></label>
          <label>${t('car.power')}<select name="power">${A().FUELS.map(f => `<option value="${f}">${t('power.' + f)}</option>`).join('')}</select></label>
          <label>€ (${t('unit.week')} / ${t('deal.sale')})<input name="price" type="number" min="1" value="180" required></label>
          <label>${t('car.mileage')}<input name="mileage" type="number" min="0" value="120000" required></label>
          <label>${t('car.kasko')}<input name="kasko" type="date"></label>
          <label>${t('car.ta')}<input name="ta" type="date"></label>
          <button class="btn btn-primary" type="submit" style="align-self:end">${t('cab.publish')}</button>
        </form>
        <div class="strip" style="grid-auto-columns:minmax(240px,260px)" id="myListings"></div>`;
      const fill = () => { $('#lfModel').innerHTML = D.CATALOG[$('#lfBrand').value].map(m => `<option>${m}</option>`).join(''); };
      $('#lfBrand').addEventListener('change', fill); fill();
      $('#listingForm').addEventListener('submit', async e => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target));
        ['year', 'price', 'mileage'].forEach(k => fd[k] = Number(fd[k]));
        try {
          await API.listings.create(fd);
          A().toast(t('cab.published')); A().renderListings(); VIEWS['fleet:listings']();
        } catch (err) {
          if (err.code === 'LIMIT') { A().renderPlans(); A().openModal('plans'); }
        }
      });
      renderMine();
    },
    'fleet:leads'() {
      view.innerHTML = D.LEADS.length ? table([t('form.name'), t('cab.car'), t('car.deal'), t('cab.date'), t('car.contact')],
        D.LEADS.map(l => `<tr><td>${A().esc(l.name)}</td><td>${l.car}</td><td>${t('deal.' + l.deal)}</td><td>${A().fmtDate(l.when)}</td>
          <td>${API.billing.plan() === 'starter' ? `<button class="btn btn-outline btn-sm" type="button" data-unlock>${t('cab.unlockLead')}</button>` : '+370 612 34567'}</td></tr>`))
        : `<div class="empty">${t('cab.leadsEmpty')}</div>`;
      view.querySelectorAll('[data-unlock]').forEach(b => b.addEventListener('click', () => { A().renderPlans(); A().openModal('plans'); }));
    },
    'fleet:billing'() {
      view.innerHTML = `<div data-plans-slot></div>
        <h3 style="margin-top:22px">${t('cab.storage')}</h3><div class="card"><div class="progress"><i style="width:23%"></i></div><p class="small muted" style="margin:.6em 0 0">115 MB / 500 MB</p></div>`;
      A().renderPlans();
    },

    // ===== COMMON =====
    async 'common:docs'() {
      view.innerHTML = `<div class="row-actions"><button class="btn btn-primary" type="button" data-cam>📷 ${t('cab.addDoc')}</button></div><div class="doc-grid" id="docGrid"></div>`;
      bindCommon();
      const docs = await API.docs.list();
      const grid = $('#docGrid');
      if (!docs.length) { grid.outerHTML = `<div class="empty">${t('cab.noDocs')}</div>`; return; }
      grid.innerHTML = docs.map(d => `<article class="doc">
        ${d.image ? `<img src="${d.image}" alt="${A().esc(d.typeLabel)}">` : `<div style="aspect-ratio:4/3;display:grid;place-items:center;font-size:2rem">📄</div>`}
        <div><b>${A().esc(d.typeLabel)}</b><span class="muted">${A().esc(d.targetLabel)}</span>${d.expires ? dl(d.expires) : ''}
        <button class="link-btn" type="button" data-del="${d.id}">${t('cab.remove')}</button></div></article>`).join('');
      grid.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => { await API.docs.remove(b.dataset.del); VIEWS['common:docs'](); }));
    },
    'common:install'() {
      view.innerHTML = `<div class="card" style="max-width:560px"><h3>${t('pwa.title')}</h3><p class="muted">${t('pwa.why')}</p>
        <button class="btn btn-primary" type="button" data-open="install">📲 ${t('pwa.howTo')}</button></div>`;
    }
  };

  function dot(date) {
    const d = A().daysTo(date), c = d < 0 ? 'bad' : d <= 30 ? 'warn' : 'ok';
    return `<span class="tag tag-${c}">${A().fmtDate(date)}</span>`;
  }
  function complianceTable(cars) {
    const rows = cars.flatMap(c => [['KASKO', c.kasko], ['TPVCA', c.tpvca], ['TA', c.ta]].map(([k, d]) => ({ c, k, d })))
      .filter(r => cars.length < D.FLEET_CARS.length ? lvl(r.d) > 0 : true)
      .sort((a, b) => new Date(a.d) - new Date(b.d));
    return table([t('cab.plate'), t('cab.car'), t('cab.driver'), t('cam.type'), t('cab.status')],
      rows.map(r => `<tr><td><b>${r.c.plate}</b></td><td>${r.c.car}</td><td>${A().esc(r.c.driver)}</td><td>${r.k}</td><td>${dl(r.d)}</td></tr>`));
  }
  function renderMine() {
    const box = $('#myListings'); if (!box) return;
    const mine = API.listings.mine();
    box.innerHTML = mine.map(c => `<article class="car-card${c.vip ? ' vip' : ''}"><div class="car-visual">${A().carSvg(c.body, c.power)}<div class="tags">${c.vip ? '<span class="tag tag-vip">VIP</span>' : ''}<span class="tag tag-white">${t('deal.' + c.deal)}</span></div></div>
      <div class="car-body"><h3>${A().esc(c.brand)} ${A().esc(c.model)} ${c.year}</h3><div class="car-price"><strong>${A().money(c.price)}</strong></div>
      <div class="row-actions" style="margin:6px 0 0">${c.vip ? '' : `<button class="btn btn-outline btn-sm" type="button" data-vip="${c.id}">${t('cab.vip')}</button>`}<button class="btn btn-ghost btn-sm" type="button" data-rm="${c.id}">${t('cab.remove')}</button></div></div></article>`).join('');
    box.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', async () => { await API.listings.remove(b.dataset.rm); A().renderListings(); VIEWS['fleet:listings'](); }));
    box.querySelectorAll('[data-vip]').forEach(b => b.addEventListener('click', async () => { await API.listings.boost(b.dataset.vip); A().toast('VIP ✓ (demo)'); A().renderListings(); renderMine(); }));
  }

  function bindCommon() {
    view.querySelectorAll('[data-cam]').forEach(b => b.addEventListener('click', () => Camera.open(b.dataset.camType)));
    const n = $('#notifyBtn', view);
    if (n) n.addEventListener('click', enableNotifications);
  }

  // ---------- reminders (Notifications API + SW) ----------
  async function enableNotifications() {
    if (!('Notification' in window)) { A().toast('Notifications not supported'); return; }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return;
    A().toast(t('cab.notifyOn'));
    const items = role === 'driver'
      ? [['KASKO', D.DRIVER.kasko], ['TPVCA', D.DRIVER.tpvca], ['TA', D.DRIVER.ta]]
      : D.FLEET_CARS.flatMap(c => [[c.plate + ' KASKO', c.kasko], [c.plate + ' TPVCA', c.tpvca], [c.plate + ' TA', c.ta]]);
    const urgent = items.filter(([, d]) => A().daysTo(d) <= 30).slice(0, 3);
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    urgent.forEach(([k, d]) => {
      const body = `${k}: ${A().fmtDate(d)} (${A().daysTo(d) < 0 ? t('cab.expired') : t('cab.soon')})`;
      if (reg) reg.showNotification('MOROZA', { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: k });
      else new Notification('MOROZA', { body });
    });
    // Продакшен: подписка Web Push (PushManager.subscribe + VAPID) и серверный cron, который шлёт напоминания за 30/7/1 день.
  }

  // ---------- Camera document scanner ----------
  const Camera = (() => {
    const dlg = $('#modal-camera'), video = $('#camVideo'), canvas = $('#camCanvas'), msg = $('#camMsg');
    let stream = null, captured = null;

    function targets() {
      const opts = [['profile', t('cam.profile')]];
      if (role === 'driver') opts.push(['car:' + D.DRIVER.plate, D.DRIVER.plate]);
      else D.FLEET_CARS.forEach(c => opts.push(['car:' + c.plate, `${c.plate} · ${c.car}`]));
      $('#camTarget').innerHTML = opts.map(([v, l]) => `<option value="${v}">${A().esc(l)}</option>`).join('');
    }
    function ui(shot) {
      $('#camShot').classList.toggle('hidden', shot); $('#camRetake').classList.toggle('hidden', !shot); $('#camSave').classList.toggle('hidden', !shot);
      video.classList.toggle('hidden', shot); canvas.classList.toggle('hidden', !shot);
    }
    async function start() {
      stop(); captured = null; ui(false); msg.textContent = '';
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = t('cam.noCam'); return; }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false });
        video.srcObject = stream;
      } catch (e) { msg.textContent = t('cam.noCam'); }
    }
    function stop() { if (stream) { stream.getTracks().forEach(tr => tr.stop()); stream = null; } }
    function shoot() {
      if (!stream || !video.videoWidth) { msg.textContent = t('cam.noCam'); return; }
      const max = 1600, sc = Math.min(1, max / Math.max(video.videoWidth, video.videoHeight));
      canvas.width = Math.round(video.videoWidth * sc); canvas.height = Math.round(video.videoHeight * sc);
      const c = canvas.getContext('2d');
      c.filter = 'contrast(1.15) brightness(1.05)'; // лёгкое улучшение читаемости документа
      c.drawImage(video, 0, 0, canvas.width, canvas.height);
      captured = canvas.toDataURL('image/jpeg', 0.82);
      ui(true);
    }
    function fromFile(file) {
      if (!file) return;
      if (file.size > 10 * 1024 * 1024) { msg.textContent = '> 10 MB'; return; }
      const r = new FileReader();
      r.onload = () => {
        if (file.type === 'application/pdf') { captured = null; dlg.dataset.pdf = file.name; ui(true); canvas.classList.add('hidden'); msg.textContent = '📄 ' + file.name; return; }
        const img = new Image();
        img.onload = () => {
          const sc = Math.min(1, 1600 / Math.max(img.width, img.height));
          canvas.width = img.width * sc; canvas.height = img.height * sc;
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          captured = canvas.toDataURL('image/jpeg', 0.82); stop(); ui(true);
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    }
    async function save(e) {
      e.preventDefault();
      if (!captured && !dlg.dataset.pdf) return;
      const typeSel = $('#camType'), tgtSel = $('#camTarget');
      await API.docs.save({
        type: typeSel.value, typeLabel: typeSel.selectedOptions[0].textContent,
        target: tgtSel.value, targetLabel: tgtSel.selectedOptions[0].textContent,
        expires: $('#camExpires').value || null, image: captured, file: dlg.dataset.pdf || null, role
      });
      // Продакшен: загрузка в объектное хранилище (S3 / R2) через presigned URL + OCR дат на сервере.
      A().toast(t('cam.saved')); dlg.close();
      if (page === 'docs') VIEWS['common:docs']();
    }
    $('#camShot').addEventListener('click', shoot);
    $('#camRetake').addEventListener('click', start);
    $('#camFile').addEventListener('change', e => fromFile(e.target.files[0]));
    $('#camForm').addEventListener('submit', save);
    dlg.addEventListener('close', () => { stop(); delete dlg.dataset.pdf; $('#camFile').value = ''; });
    return {
      open(type) {
        targets(); if (type) $('#camType').value = type;
        $('#camExpires').value = '';
        A().openModal('camera'); start();
      }
    };
  })();

  document.addEventListener('langchange', () => { if (!root.classList.contains('hidden')) render(); });
  document.addEventListener('billingchange', () => { if (!root.classList.contains('hidden')) render(); });
  if (location.hash === '#cabinet' && API.auth.session()) setTimeout(() => open(), 100);

  window.CABINET = { open, close, camera: Camera };
})();
