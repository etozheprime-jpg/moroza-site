/* MOROZA — админ-панель (роль admin): модерация объявлений и отзывов, автопарки и TOP-3, пользователи, подписки, настройки.
 * Mock-режим хранит изменения в localStorage (ключи g.*). В продакшене — эндпоинты /admin/* с проверкой роли на сервере. */
(function () {
  'use strict';
  const API = window.API, D = window.MOROZA_DATA;
  const A = () => window.APP;
  const t = (k, v) => window.I18N.t(k, v);
  const esc = s => A().esc(s);

  const NAV = [
    ['overview', '📊', 'admin.overview'], ['listings', '📢', 'admin.listings'], ['reviews', '⭐', 'admin.reviews'],
    ['fleets', '🏢', 'admin.fleets'], ['users', '👥', 'admin.users'], ['billing', '💳', 'admin.billing'], ['settings', '⚙️', 'admin.settings']
  ];

  function refreshPublic() { A().renderListings(); A().renderFleets(); A().renderPlans(); A().reviewsRender(); }
  const fleetName = id => (D.FLEETS.find(f => f.id === id) || {}).name || (id === 'mine' ? 'MOROZA demo' : '—');
  const mrr = st => D.ADMIN.users.reduce((s, u) => s + (u.plan === 'pro' ? st.proPrice : u.plan === 'ent' ? st.entPrice : 0), 0);
  const demoTag = `<span class="demo-tag">${t('admin.demoData')}</span>`;
  const searchBox = () => `<input type="search" class="admin-search" placeholder="${esc(t('admin.search'))}" aria-label="${esc(t('admin.search'))}">`;
  function bindSearch(view) {
    const inp = view.querySelector('.admin-search'); if (!inp) return;
    inp.addEventListener('input', () => {
      const q = inp.value.trim().toLowerCase();
      view.querySelectorAll('tbody tr').forEach(tr => { tr.hidden = q && !tr.textContent.toLowerCase().includes(q); });
    });
  }

  const VIEWS = {
    overview(view, h) {
      const st = API.admin.settings();
      const all = API.listings.all({ includeHidden: true });
      const hidden = all.filter(c => API.admin.isHidden(c.id)).length;
      const pending = API.reviews.queue().filter(r => r.status === 'pending').length;
      const max = Math.max(...D.ADMIN.revenue);
      const months = D.ADMIN.revenue.map((_, i) => new Date(new Date().getFullYear(), new Date().getMonth() - (D.ADMIN.revenue.length - 1 - i), 1).toLocaleDateString(window.I18N.lang, { month: window.I18N.lang === 'lt' ? 'long' : 'short' }));
      view.innerHTML = `<div class="kpis">
          ${h.kpi(t('admin.kUsers'), D.ADMIN.users.length)}${h.kpi(t('admin.kFleets'), D.FLEETS.length)}
          ${h.kpi(t('admin.kListings'), all.length - hidden)}${h.kpi(t('admin.kHidden'), hidden)}
          ${h.kpi(t('admin.kPending'), pending)}${h.kpi(t('admin.kMrr'), A().money(mrr(st)))}
        </div>
        <div class="card"><div class="row-actions" style="justify-content:space-between;margin:0 0 12px"><h3 style="margin:0">${t('admin.revenue')}</h3>${demoTag}</div>
          <div class="bars">${D.ADMIN.revenue.map((v, i) => `<div class="bar"><i style="height:${Math.round(v / max * 100)}%"><b>${A().money(v)}</b></i><span>${esc(months[i])}</span></div>`).join('')}</div></div>`;
    },

    listings(view) {
      const all = API.listings.all({ includeHidden: true });
      view.innerHTML = `<div class="row-actions">${searchBox()}</div>` +
        tableHtml([t('cab.car'), t('car.deal'), '€', t('car.fleet'), t('car.city'), t('cab.status'), 'VIP', t('admin.actions')],
          all.map(c => {
            const hid = API.admin.isHidden(c.id);
            return `<tr><td><b>${esc(c.brand)} ${esc(c.model)}</b> ${c.year}</td><td>${t('deal.' + c.deal)}</td><td>${A().money(c.price)}</td><td>${esc(fleetName(c.fleetId))}</td><td>${esc(c.city)}</td>
              <td><span class="tag tag-${hid ? 'bad' : 'ok'}">${t(hid ? 'admin.hiddenSt' : 'admin.active')}</span></td>
              <td><label class="switch"><input type="checkbox" data-vip="${c.id}" ${c.vip ? 'checked' : ''}><span></span></label></td>
              <td><button class="btn btn-${hid ? 'primary' : 'outline'} btn-sm" type="button" data-hide="${c.id}">${t(hid ? 'admin.show' : 'admin.hide')}</button></td></tr>`;
          }));
      view.querySelectorAll('[data-hide]').forEach(b => b.addEventListener('click', () => { API.admin.toggleHidden(b.dataset.hide); refreshPublic(); VIEWS.listings(view); }));
      view.querySelectorAll('[data-vip]').forEach(b => b.addEventListener('change', () => { API.admin.toggleVip(b.dataset.vip); refreshPublic(); }));
      bindSearch(view);
    },

    reviews(view) {
      const q = API.reviews.queue().slice().reverse();
      const st = { pending: 'warn', approved: 'ok', rejected: 'bad' };
      view.innerHTML = `<div class="row-actions"><button class="btn btn-outline btn-sm" type="button" id="seedReview">＋ ${t('admin.seedReview')}</button></div>` +
        (q.length ? tableHtml([t('form.name'), t('cab.car'), '★', t('form.msg'), t('cab.status'), t('admin.actions')], q.map(r => `<tr>
          <td>${esc(r.name)}</td><td>${esc(r.car)}</td><td>${'★'.repeat(r.rating)}</td><td class="wrap">${esc(r.text[window.I18N.lang] || r.text.lt || '')}</td>
          <td><span class="tag tag-${st[r.status]}">${t('admin.' + r.status)}</span></td>
          <td class="nowrap">${r.status !== 'approved' ? `<button class="btn btn-primary btn-sm" type="button" data-mod="${r.id}" data-st="approved">${t('admin.approve')}</button>` : ''}
            ${r.status !== 'rejected' ? `<button class="btn btn-ghost btn-sm" type="button" data-mod="${r.id}" data-st="rejected">${t('admin.reject')}</button>` : ''}</td></tr>`))
          : `<div class="empty">${t('admin.pendingEmpty')}</div>`);
      view.querySelectorAll('[data-mod]').forEach(b => b.addEventListener('click', async () => { await API.reviews.moderate(b.dataset.mod, b.dataset.st); A().reviewsRender(); VIEWS.reviews(view); }));
      view.querySelector('#seedReview').addEventListener('click', async () => {
        await API.reviews.submit({ name: 'Mantas R.', city: 'Vilnius', deal: 'rent', car: 'Toyota Corolla 2021', rating: 5, months: 3,
          text: { lt: 'Testinis atsiliepimas moderavimui.', ru: 'Тестовый отзыв для модерации.', en: 'Test review for moderation.' } });
        VIEWS.reviews(view);
      });
    },

    fleets(view) {
      view.innerHTML = tableHtml([t('car.fleet'), t('car.city'), t('fleets.cars'), t('fleets.rating'), t('admin.top'), t('admin.verified')],
        D.FLEETS.map(f => `<tr><td><span class="mini-logo" style="--c:${f.color}">${esc(f.short)}</span> <b>${esc(f.name)}</b></td><td>${esc(f.city)}</td><td>${f.cars}</td><td>★ ${f.rating}</td>
          <td><select data-top="${f.id}" aria-label="TOP">${['', 1, 2, 3].map(n => `<option value="${n}" ${String(f.top || '') === String(n) ? 'selected' : ''}>${n || '—'}</option>`).join('')}</select></td>
          <td><label class="switch"><input type="checkbox" data-ver="${f.id}" ${f.verified ? 'checked' : ''}><span></span></label></td></tr>`)) +
        `<div class="row-actions" style="margin-top:14px"><button class="btn btn-primary" type="button" id="saveTop">${t('admin.save')}</button></div>`;
      view.querySelectorAll('[data-top]').forEach(sel => sel.addEventListener('change', () => {
        if (!sel.value) return; // одно место — один автопарк
        view.querySelectorAll('[data-top]').forEach(o => { if (o !== sel && o.value === sel.value) o.value = ''; });
      }));
      view.querySelectorAll('[data-ver]').forEach(b => b.addEventListener('change', () => API.admin.toggleVerified(b.dataset.ver)));
      view.querySelector('#saveTop').addEventListener('click', () => {
        const map = {}; view.querySelectorAll('[data-top]').forEach(s => { if (s.value) map[s.dataset.top] = Number(s.value); });
        if (Object.keys(map).length !== 3) { A().toast('TOP-3: 1 · 2 · 3'); return; }
        API.admin.setTop(map); refreshPublic(); A().toast(t('admin.topSaved'));
      });
    },

    users(view) {
      const plan = { starter: 'Starter', pro: 'Fleet Pro', ent: 'Enterprise' };
      view.innerHTML = `<div class="row-actions">${searchBox()}${demoTag}</div>` +
        tableHtml([t('form.name'), 'Email', t('form.role'), t('admin.plan'), t('admin.registered')], D.ADMIN.users.map(u => `<tr>
          <td><b>${esc(u.name)}</b></td><td>${esc(u.email)}</td><td><span class="tag tag-${u.role === 'fleet' ? 'white' : 'blue'}">${t('role.' + u.role)}</span></td>
          <td>${u.role === 'fleet' ? plan[u.plan] : '—'}</td><td>${A().fmtDate(u.created)}</td></tr>`));
      bindSearch(view);
    },

    billing(view, h) {
      const st = API.admin.settings();
      const fleets = D.ADMIN.users.filter(u => u.role === 'fleet');
      const count = id => fleets.filter(u => u.plan === id).length;
      view.innerHTML = `<div class="kpis">${h.kpi('Starter', count('starter'))}${h.kpi('Fleet Pro', count('pro'), `<span class="small muted">${A().money(st.proPrice)}${t('pricing.month')}</span>`)}
          ${h.kpi('Enterprise', count('ent'), `<span class="small muted">${t('plan.from')} ${A().money(st.entPrice)}${t('pricing.month')}</span>`)}${h.kpi(t('admin.kMrr'), A().money(mrr(st)))}</div>
        <div class="row-actions" style="justify-content:space-between"><h3 style="margin:0">${t('admin.subs')}</h3>${demoTag}</div>` +
        tableHtml([t('car.fleet'), 'Email', t('admin.plan'), '€' + t('pricing.month'), t('admin.registered')], fleets.map(u => `<tr><td><b>${esc(u.name)}</b></td><td>${esc(u.email)}</td>
          <td>${{ starter: 'Starter', pro: 'Fleet Pro', ent: 'Enterprise' }[u.plan]}</td><td>${A().money(u.plan === 'pro' ? st.proPrice : u.plan === 'ent' ? st.entPrice : 0)}</td><td>${A().fmtDate(u.created)}</td></tr>`));
    },

    settings(view) {
      const st = API.admin.settings();
      const f = (k, min, max) => `<label>${t('admin.' + k)}<input type="number" name="${k}" value="${st[k]}" min="${min}" max="${max}" required></label>`;
      view.innerHTML = `<form class="card listing-form" id="adminSettings" style="max-width:760px">
          ${f('freeSlots', 0, 50)}${f('proPrice', 0, 9999)}${f('entPrice', 0, 99999)}${f('trialDays', 0, 90)}
          <button class="btn btn-primary" type="submit" style="align-self:end">${t('admin.save')}</button></form>`;
      view.querySelector('#adminSettings').addEventListener('submit', async e => {
        e.preventDefault();
        const fd = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, Math.max(0, Number(v) || 0)]));
        await API.admin.saveSettings(fd); refreshPublic(); A().toast(t('admin.saved'));
      });
    }
  };

  function tableHtml(heads, rows) {
    return `<div class="table-wrap"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  }

  window.ADMIN = {
    NAV,
    render(page, view, helpers) {
      if (!API.auth.isAdmin()) { view.innerHTML = `<div class="empty">403</div>`; return; }
      (VIEWS[page] || VIEWS.overview)(view, helpers);
    }
  };
})();
