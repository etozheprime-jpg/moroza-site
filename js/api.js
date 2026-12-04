/* MOROZA — слой данных.
 * Сейчас работает в MOCK-режиме (localStorage + IndexedDB).
 * Для подключения backend задайте window.MOROZA_CONFIG = { apiBase: 'https://api.moroza.lt' }
 * до подключения скриптов — все методы переключатся на fetch() к REST API (контракт описан в docs/API.md).
 */
(function () {
  'use strict';
  const CFG = Object.assign({ apiBase: null }, window.MOROZA_CONFIG || {});
  const D = window.MOROZA_DATA;

  // Хранилище. Данные демо-сессии изолированы префиксом moroza.demo.* и удаляются при выходе из демо.
  // Ключи из SHARED и с префиксом g.* (глобальные данные админки в mock-режиме) общие для всех.
  const SHARED = new Set(['session', 'consent', 'gameRecords', 'promo', 'asSeen']);
  const raw = k => { try { const v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } };
  const keyOf = k => {
    if (SHARED.has(k) || k.startsWith('g.')) return 'moroza.' + k;
    const s = raw('moroza.session');
    return (s && s.demo ? 'moroza.demo.' : 'moroza.') + k;
  };
  const LS = {
    get(k, def) { const v = raw(keyOf(k)); return v == null ? def : v; },
    set(k, v) { try { localStorage.setItem(keyOf(k), JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(keyOf(k)); } catch (e) {} },
    clearDemo() { try { Object.keys(localStorage).filter(k => k.startsWith('moroza.demo.')).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
  };

  // ---------- настройки платформы (админка) ----------
  function applySettings() {
    const st = Object.assign({}, D.SETTINGS_DEFAULT, LS.get('g.settings', {}));
    D.FREE_SLOTS = st.freeSlots;
    const pl = id => D.PLANS.find(p => p.id === id);
    pl('starter').slots = st.freeSlots; pl('pro').price = st.proPrice; pl('ent').price = st.entPrice;
    const top = LS.get('g.top', null);
    if (top) D.FLEETS.forEach(f => { f.top = top[f.id] || undefined; });
    const verified = LS.get('g.verified', null);
    D.FLEETS.forEach(f => { f.verified = verified ? Boolean(verified[f.id]) : Boolean(f.top); });
    return st;
  }

  async function http(method, path, body) {
    const res = await fetch(CFG.apiBase + path, {
      method, credentials: 'include', // сессия в HttpOnly Secure SameSite=Lax cookie
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'moroza-web' },
      body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) throw new Error('API ' + res.status);
    return res.status === 204 ? null : res.json();
  }

  const isEmail = s => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(String(s).trim());
  const isLtPhone = s => /^\+?370\s?6\d{2}\s?\d{5}$/.test(String(s).trim());

  // ---------- IndexedDB для фото документов ----------
  const idb = (() => {
    let dbp;
    function open() {
      if (dbp) return dbp;
      dbp = new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) return reject(new Error('no idb'));
        const r = indexedDB.open('moroza', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('docs', { keyPath: 'id' });
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
      return dbp;
    }
    async function tx(mode, fn) {
      const db = await open();
      return new Promise((resolve, reject) => {
        const t = db.transaction('docs', mode); const store = t.objectStore('docs');
        const req = fn(store);
        t.oncomplete = () => resolve(req && req.result);
        t.onerror = () => reject(t.error);
      });
    }
    return {
      put: doc => tx('readwrite', s => s.put(doc)),
      all: () => tx('readonly', s => s.getAll()),
      del: id => tx('readwrite', s => s.delete(id))
    };
  })();

  const API = {
    LS, isEmail, isLtPhone,

    auth: {
      session() { return LS.get('session', null); },
      async loginEmail(email, role) {
        if (!isEmail(email)) throw new Error('badEmail');
        if (CFG.apiBase) return http('POST', '/auth/magic-link', { email, role });
        const s = { email: email.trim().toLowerCase(), role: role || 'driver', provider: 'email', at: Date.now() };
        LS.set('session', s); return s;
      },
      async loginProvider(provider, role) {
        // Продакшен: редирект на /auth/google | /auth/apple (OAuth 2.0 / Sign in with Apple), /auth/sms (OTP).
        if (CFG.apiBase) { location.href = CFG.apiBase + '/auth/' + provider; return null; }
        const s = { email: provider === 'phone' ? '+370 6•• •••••' : 'demo.' + provider + '@moroza.lt', role: role || 'driver', provider, at: Date.now() };
        LS.set('session', s); return s;
      },
      async logout() { const s = LS.get('session', null); if (s && s.demo) { LS.clearDemo(); API.docs.clearDemo(); } if (CFG.apiBase && !(s && s.demo)) await http('POST', '/auth/logout'); LS.del('session'); },
      // Демо-режим: без регистрации, данные изолированы и не уходят на сервер
      startDemo(role) {
        const names = { driver: 'demo.vairuotojas@moroza.lt', fleet: 'demo.autoparkas@moroza.lt', admin: 'demo.admin@moroza.lt' };
        LS.clearDemo();
        const s = { email: names[role] || names.driver, role, provider: 'demo', demo: true, at: Date.now() };
        LS.set('session', s);
        if (role === 'fleet') LS.set('plan', 'pro');
        return s;
      },
      isDemo() { const s = LS.get('session', null); return Boolean(s && s.demo); },
      isAdmin() { const s = LS.get('session', null); return Boolean(s && s.role === 'admin'); },
      setRole(role) { const s = LS.get('session', null); if (s) { s.role = role; LS.set('session', s); } return s; }
    },

    listings: {
      all(opts) {
        const hidden = new Set(LS.get('g.hidden', [])), vip = new Set(LS.get('g.vip', []));
        return D.LISTINGS.concat(LS.get('myListings', []))
          .map(c => vip.has(c.id) && !c.vip ? Object.assign({}, c, { vip: true }) : c)
          .filter(c => (opts && opts.includeHidden) || !hidden.has(c.id));
      },
      mine() { return LS.get('myListings', []); },
      slots() {
        const plan = API.billing.plan();
        const planSlots = (D.PLANS.find(p => p.id === plan) || D.PLANS[0]).slots;
        const extra = LS.get('extraSlots', 0);
        const used = API.listings.mine().length;
        return { used, free: D.FREE_SLOTS, total: planSlots + extra, extra, plan, canAdd: used < planSlots + extra };
      },
      async create(data) {
        const s = API.listings.slots();
        if (!s.canAdd) { const e = new Error('limit'); e.code = 'LIMIT'; throw e; }
        if (CFG.apiBase) return http('POST', '/listings', data);
        const item = Object.assign({
          id: 'm' + Date.now(), fleetId: 'mine', status: 'available', vip: false, createdAt: Date.now(),
          kasko: '', tpvca: '', ta: '', deposit: 0, termWeeks: 0, city: 'Vilnius'
        }, data);
        item.body = D.BODY[item.model] || 'sedan';
        const list = API.listings.mine(); list.unshift(item); LS.set('myListings', list);
        return item;
      },
      async remove(id) { LS.set('myListings', API.listings.mine().filter(l => l.id !== id)); },
      async boost(id) { const l = API.listings.mine(); const it = l.find(x => x.id === id); if (it) it.vip = true; LS.set('myListings', l); }
    },

    billing: {
      plan() { return LS.get('plan', 'starter'); },
      async setPlan(id) {
        // Продакшен: POST /billing/checkout -> redirect на Stripe Checkout / Paysera / Montonio
        if (CFG.apiBase) return http('POST', '/billing/checkout', { plan: id });
        LS.set('plan', id); return id;
      },
      async buySlot(n = 1) { LS.set('extraSlots', LS.get('extraSlots', 0) + n); },
      async buyAddon(id) { if (CFG.apiBase) return http('POST', '/billing/addon', { id }); return id; }
    },

    docs: {
      // demo-документы помечаются флагом demo и не смешиваются с настоящими
      async save(doc) { doc.id = doc.id || 'd' + Date.now(); doc.createdAt = Date.now(); doc.demo = API.auth.isDemo(); try { await idb.put(doc); } catch (e) { const l = LS.get('docsFallback', []); l.push(doc); LS.set('docsFallback', l.slice(-10)); } return doc; },
      async list() {
        const demo = API.auth.isDemo();
        let l; try { l = await idb.all(); } catch (e) { l = LS.get('docsFallback', []); }
        return l.filter(d => Boolean(d.demo) === demo).sort((a, b) => b.createdAt - a.createdAt);
      },
      async remove(id) { try { await idb.del(id); } catch (e) {} },
      async clearDemo() { try { const l = await idb.all(); await Promise.all(l.filter(d => d.demo).map(d => idb.del(d.id))); } catch (e) {} }
    },

    reviews: {
      public() { return D.REVIEWS.concat(LS.get('g.reviews', []).filter(r => r.status === 'approved')); },
      queue() { return LS.get('g.reviews', []); },
      async submit(r) { if (CFG.apiBase) return http('POST', '/reviews', r); const q = LS.get('g.reviews', []); q.push(Object.assign({ id: 'r' + Date.now(), status: 'pending', at: Date.now() }, r)); LS.set('g.reviews', q); },
      async moderate(id, status) { const q = LS.get('g.reviews', []); const it = q.find(x => x.id === id); if (it) it.status = status; LS.set('g.reviews', q); }
    },

    // Админка. В продакшене каждый метод — защищённый эндпоинт /admin/* с проверкой роли на сервере (RBAC) и аудит-логом.
    admin: {
      settings() { return applySettings(); },
      async saveSettings(st) { LS.set('g.settings', st); return applySettings(); },
      toggleHidden(id) { const h = new Set(LS.get('g.hidden', [])); h.has(id) ? h.delete(id) : h.add(id); LS.set('g.hidden', [...h]); return h.has(id); },
      isHidden(id) { return LS.get('g.hidden', []).includes(id); },
      toggleVip(id) { const v = new Set(LS.get('g.vip', [])); v.has(id) ? v.delete(id) : v.add(id); LS.set('g.vip', [...v]); return v.has(id); },
      setTop(map) { LS.set('g.top', map); applySettings(); },
      toggleVerified(id) { const v = LS.get('g.verified', null) || Object.fromEntries(D.FLEETS.map(f => [f.id, Boolean(f.top)])); v[id] = !v[id]; LS.set('g.verified', v); applySettings(); }
    },

    leads: {
      async send(carId) { if (CFG.apiBase) return http('POST', '/leads', { carId }); const l = LS.get('sentLeads', []); l.push({ carId, at: Date.now() }); LS.set('sentLeads', l); }
    },

    contact: {
      async send(payload) { if (CFG.apiBase) return http('POST', '/contact', payload); await new Promise(r => setTimeout(r, 500)); return { ok: true }; }
    },

    assistant: {
      // Если задан apiBase — ответы генерирует LLM на сервере (/assistant/chat), иначе локальный движок.
      remote: Boolean(CFG.apiBase),
      async ask(messages, lang) { return http('POST', '/assistant/chat', { messages, lang }); }
    }
  };

  applySettings();
  window.API = API;
})();
