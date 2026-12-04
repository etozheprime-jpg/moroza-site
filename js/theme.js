/* MOROZA — тема оформления: «как на устройстве» (по умолчанию), светлая или тёмная.
 * Подключается в <head> без defer, чтобы не было вспышки неправильной темы. */
(function () {
  'use strict';
  const KEY = 'moroza.theme';
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  let pref = 'auto';
  try { pref = localStorage.getItem(KEY) || 'auto'; } catch (e) {}

  function resolved() { return pref === 'auto' ? (mq.matches ? 'dark' : 'light') : pref; }
  function apply() {
    const r = resolved(), root = document.documentElement;
    root.dataset.theme = r;
    root.dataset.themePref = pref;
    root.style.colorScheme = r;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', r === 'dark' ? '#0A0D12' : '#FFFFFF');
    document.dispatchEvent(new CustomEvent('themechange', { detail: { pref, theme: r } }));
  }
  function set(p) {
    pref = ['auto', 'light', 'dark'].includes(p) ? p : 'auto';
    try { localStorage.setItem(KEY, pref); } catch (e) {}
    apply();
  }
  mq.addEventListener ? mq.addEventListener('change', () => pref === 'auto' && apply()) : mq.addListener(() => pref === 'auto' && apply());
  apply();
  window.THEME = { set, get pref() { return pref; }, get theme() { return resolved(); } };
})();
