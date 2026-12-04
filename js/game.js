/* MOROZA Shift / Taxi Rush — лёгкая canvas-игра (3 полосы). */
(function () {
  'use strict';
  const { t } = window.I18N;
  const API = window.API;
  const cv = document.getElementById('gameCanvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height, LANES = 3, LW = W / LANES;
  const $ = id => document.getElementById(id);
  const overlay = $('gameOverlay'), msg = $('gameMsg'), startBtn = $('gameStart');

  const TYPES = {
    order: { color: '#22C55E', score: 10, label: '€' },
    bolt: { color: '#3B82F6', score: 25, energy: 35, label: '⚡' },
    jam: { color: '#64748B', life: -1 },
    fine: { color: '#EF4444', score: -30, label: '!' }
  };

  let g = null, raf = 0, last = 0, visible = true, played = false;

  function reset() {
    g = { lane: 1, x: LW * 1.5, score: 0, lives: 3, energy: 100, speed: 220, items: [], spawn: 0, road: 0, running: true, hurt: 0 };
  }

  function spawn() {
    const r = Math.random();
    const type = r < .45 ? 'order' : r < .58 ? 'bolt' : r < .85 ? 'jam' : 'fine';
    const lane = Math.floor(Math.random() * LANES);
    if (g.items.some(it => it.lane === lane && it.y < 90)) return;
    g.items.push({ type, lane, y: -60 });
  }

  function move(dir) { if (!g || !g.running) return; g.lane = Math.max(0, Math.min(LANES - 1, g.lane + dir)); }

  function update(dt) {
    g.speed += dt * 6;
    g.road = (g.road + g.speed * dt) % 60;
    g.energy -= dt * 3.2;
    g.hurt = Math.max(0, g.hurt - dt);
    g.x += ((g.lane + .5) * LW - g.x) * Math.min(1, dt * 14);
    g.spawn -= dt;
    if (g.spawn <= 0) { spawn(); g.spawn = Math.max(.32, .9 - g.speed / 1400); }
    const py = H - 110;
    for (const it of g.items) {
      it.y += g.speed * dt;
      if (!it.hit && it.lane === g.lane && it.y + 50 > py && it.y < py + 70) {
        it.hit = true;
        const T = TYPES[it.type];
        if (T.score) g.score = Math.max(0, g.score + T.score);
        if (T.energy) g.energy = Math.min(100, g.energy + T.energy);
        if (T.life) { g.lives += T.life; g.hurt = .6; if (navigator.vibrate) navigator.vibrate(80); }
      }
    }
    g.items = g.items.filter(it => it.y < H + 60 && !it.hit);
    if (g.lives <= 0 || g.energy <= 0) end(g.energy <= 0);
  }

  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

  function drawCar(x, y, body, accent) {
    ctx.fillStyle = body; roundRect(x - 22, y, 44, 76, 10); ctx.fill();
    ctx.fillStyle = '#0A0D12'; roundRect(x - 16, y + 14, 32, 18, 5); ctx.fill(); roundRect(x - 16, y + 48, 32, 14, 5); ctx.fill();
    ctx.fillStyle = accent; ctx.fillRect(x - 10, y + 36, 20, 6);
  }

  function draw() {
    ctx.fillStyle = '#0B1017'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#121925'; ctx.fillRect(10, 0, W - 20, H);
    ctx.strokeStyle = 'rgba(248,250,252,.35)'; ctx.lineWidth = 3; ctx.setLineDash([26, 34]); ctx.lineDashOffset = -g.road;
    for (let i = 1; i < LANES; i++) { ctx.beginPath(); ctx.moveTo(i * LW, 0); ctx.lineTo(i * LW, H); ctx.stroke(); }
    ctx.setLineDash([]);
    for (const it of g.items) {
      const x = (it.lane + .5) * LW, T = TYPES[it.type];
      if (it.type === 'jam') { drawCar(x, it.y - 10, '#475569', '#EF4444'); continue; }
      ctx.fillStyle = T.color; ctx.beginPath(); ctx.arc(x, it.y + 25, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 18px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(T.label, x, it.y + 26);
    }
    if (!(g.hurt > 0 && Math.floor(g.hurt * 10) % 2)) drawCar(g.x, H - 110, '#F8FAFC', '#1D4ED8');
    ctx.fillStyle = '#1D4ED8'; ctx.fillRect(0, H - 6, W * Math.max(0, g.energy) / 100, 6);
    $('gScore').textContent = g.score; $('gLives').textContent = g.lives; $('gEnergy').textContent = Math.max(0, Math.round(g.energy));
  }

  function loop(ts) {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    if (g.running && visible) { update(dt); draw(); }
    if (g.running) raf = requestAnimationFrame(loop);
  }

  function promoFor(score) { return 'MRZ-VIP-' + ((score * 7919) % 9000 + 1000); }

  function end(empty) {
    g.running = false; cancelAnimationFrame(raf);
    const recs = API.LS.get('gameRecords', []);
    recs.push({ s: g.score, d: Date.now() }); recs.sort((a, b) => b.s - a.s);
    API.LS.set('gameRecords', recs.slice(0, 5));
    renderRecords();
    let text = (empty ? t('game.empty') + '\n' : '') + t('game.over', { s: g.score });
    msg.textContent = text;
    if (g.score >= 300) {
      const p = document.createElement('p');
      p.innerHTML = `${t('game.promo')} <span class="promo"></span>`;
      p.querySelector('.promo').textContent = promoFor(g.score);
      msg.appendChild(document.createElement('br')); msg.appendChild(p);
      API.LS.set('promo', promoFor(g.score));
    }
    startBtn.textContent = t('game.again');
    overlay.classList.remove('hidden');
  }

  function start() {
    played = true; reset(); overlay.classList.add('hidden'); last = performance.now();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    cv.focus({ preventScroll: true });
  }

  function renderRecords() {
    const recs = API.LS.get('gameRecords', []);
    const ol = $('gameRecords');
    ol.innerHTML = '';
    if (!recs.length) { const li = document.createElement('li'); li.textContent = t('game.noRecords'); ol.appendChild(li); return; }
    recs.forEach(r => { const li = document.createElement('li'); li.textContent = `${r.s} — ${new Date(r.d).toLocaleDateString()}`; ol.appendChild(li); });
  }

  startBtn.addEventListener('click', start);
  cv.tabIndex = 0;
  document.addEventListener('keydown', e => {
    if (!g || !g.running) return;
    if (['ArrowLeft', 'a', 'A'].includes(e.key)) { move(-1); e.preventDefault(); }
    if (['ArrowRight', 'd', 'D'].includes(e.key)) { move(1); e.preventDefault(); }
  });
  let sx = null;
  cv.addEventListener('pointerdown', e => { sx = e.clientX; });
  cv.addEventListener('pointerup', e => {
    if (sx == null) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 24) move(dx > 0 ? 1 : -1);
    else { const r = cv.getBoundingClientRect(); move(e.clientX - r.left < r.width / 2 ? -1 : 1); }
    sx = null;
  });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; last = performance.now(); }, { threshold: .3 }).observe(cv);
  document.addEventListener('visibilitychange', () => { if (document.hidden) visible = false; });
  function idleText() { if (!played) { msg.textContent = t('game.start'); startBtn.textContent = t('game.play'); } else startBtn.textContent = t('game.again'); }
  document.addEventListener('langchange', () => { renderRecords(); idleText(); });

  // стартовый кадр
  reset(); g.running = false; draw(); renderRecords(); idleText();
})();
