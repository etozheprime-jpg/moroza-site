/* MOROZA — слой данных.
 * Сейчас работает в MOCK-режиме (localStorage + IndexedDB).
 * Для подключения backend задайте window.MOROZA_CONFIG = { apiBase: 'https://api.moroza.lt' }
 * до подключения скриптов — все методы переключатся на fetch() к REST API (контракт описан в docs/API.md).
 */
(function () {
  'use strict';
  const CFG = Object.assign({ apiBase: null }, window.MOROZA_CONFIG || {});
  const D = window.MOROZA_DATA;

  const LS = {
    get(k, def) { try { const v = localStorage.getItem('moroza.' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem('moroza.' + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem('moroza.' + k); } catch (e) {} }
  };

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
      async logout() { if (CFG.apiBase) await http('POST', '/auth/logout'); LS.del('session'); },
      setRole(role) { const s = LS.get('session', null); if (s) { s.role = role; LS.set('session', s); } return s; }
    },

    listings: {
      all() { return D.LISTINGS.concat(LS.get('myListings', [])); },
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
      async save(doc) { doc.id = doc.id || 'd' + Date.now(); doc.createdAt = Date.now(); try { await idb.put(doc); } catch (e) { const l = LS.get('docsFallback', []); l.push(doc); LS.set('docsFallback', l.slice(-10)); } return doc; },
      async list() { try { return (await idb.all()).sort((a, b) => b.createdAt - a.createdAt); } catch (e) { return LS.get('docsFallback', []); } },
      async remove(id) { try { await idb.del(id); } catch (e) {} }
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

  window.API = API;
})();
