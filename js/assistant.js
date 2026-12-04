/* MOROZA — ИИ-ассистент: виджет справа снизу, автопоказ при запуске, напоминание после 5 минут бездействия,
 * голосовой ввод (Web Speech API: SpeechRecognition) и озвучка ответов (speechSynthesis) на LT / RU / EN.
 * Без backend работает локальный intent-движок по каталогу; с backend — LLM через API.assistant.ask().
 */
(function () {
  'use strict';
  const { t } = window.I18N;
  const API = window.API, D = window.MOROZA_DATA;
  const $ = id => document.getElementById(id);
  const panel = $('asPanel'), fab = $('asFab'), teaser = $('asTeaser'), log = $('asLog'), input = $('asText'), mic = $('asMic'), langSel = $('asLang');
  const IDLE_MS = 5 * 60 * 1000;
  const SPEECH_LANG = { lt: 'lt-LT', ru: 'ru-RU', en: 'en-US' };

  let aLang = window.I18N.lang;
  let history = [];
  let spokeByVoice = false;

  // ---------- intent engine ----------
  const KW = {
    greet: /\b(labas|sveik|hello|hi|hey|привет|здравств|добр)/i,
    rent: /(nuom(?!.*išperk)|rent(?!-to)|аренд|снять|арендов)/i,
    buyout: /(išperk|rent.?to.?own|buyout|lease|выкуп|лизинг)/i,
    sale: /(pirk|pardav|buy|purchase|sale|купить|покупк|продаж)/i,
    ev: /(tesla|ev\b|elektr|electric|электр|bz4x|зарядк|charging)/i,
    hybrid: /(hybrid|hibrid|гибрид|benzin|бензин|petrol)/i,
    lpg: /(lpg|duj|газ|gas\b|пропан)/i,
    van: /(pacifica|minivan|mikroautobus|7 viet|7 seat|7 мест|минивэн|prius plus|didel)/i,
    price: /(kain|kiek|cost|price|cheap|pig|цен|сколько|дешев|стоит|бюджет|budget)/i,
    plans: /(plan|tarif|limit|nemokam|free|бесплат|тариф|лимит|vip|top|топ|skelbim|объявлен|listing|publish|опубликов|4)/i,
    docs: /(draud|kasko|tpvca|insurance|страхов|techn|apži|inspection|техосмотр|\bta\b|\bто\b|dokument|document|документ|camera|kamer|камер)/i,
    install: /(įdieg|install|pwa|ekran|home screen|установ|экран|приложен|app)/i,
    contact: /(kontakt|contact|контакт|telefon|phone|email|pašt|связ)/i,
    calc: /(apskai|calculat|расчит|рассчит|посчит|выгод|naud|benefit|save|сэконом|profit)/i,
    register: /(registr|sign ?up|account|регистр|кабинет|cabinet|login|prisijung|войти)/i
  };

  const R = {
    lt: {
      greet: 'Labas! Esu MOROZA asistentas. Pasakykite biudžetą per savaitę (pvz., „iki 200 €“) ir ką norite: nuomą, pirkimą ar išperkamąją nuomą.',
      found: 'Radau {n} tinkamus automobilius:', none: 'Pagal tokius kriterijus nieko neradau. Pabandykite didesnį biudžetą arba kitą variklį.',
      plans: 'Autoparkai gali skelbti iki 3 automobilių nemokamai (Starter). Daugiau automobilių — Fleet Pro (39 €/mėn., iki 25 auto, 14 d. nemokamai) arba Enterprise be limito. Vairuotojams viskas nemokama. Planai — skiltyje „Autoparkams“.',
      docs: 'Kabinete matysite KASKO, TPVCA ir TA terminus su spalviniais indikatoriais: žalia — galioja, geltona — liko mažiau nei 30 d., raudona — pasibaigęs. Dokumentus galite nufotografuoti kamera skiltyje „Dokumentai“.',
      install: 'iPhone: Safari → „Bendrinti“ → „Pridėti prie pradžios ekrano“. Android: Chrome → ⋮ → „Įdiegti programą“. Atidarau instrukciją.',
      contact: 'Rašykite info@moroza.lt arba skambinkite +370 600 00000. Kontaktų forma — puslapio apačioje.',
      register: 'Registracija nemokama: el. paštas, Google, iCloud arba telefonas. Atidarau prisijungimą.',
      calc: 'Palyginimas 3 metams: nuoma po {r} €/sav. ≈ {rt} € ir automobilis nelieka jums. Išperkamoji nuoma po {b} €/sav. ≈ {bt} €, o pabaigoje automobilis jūsų. Skirtumas savaitei — {d} €.',
      fallback: 'Galiu padėti: parinkti automobilį pagal biudžetą, palyginti nuomą ir išperkamąją nuomą, paaiškinti planus, draudimo / TA priminimus ir įdiegimą į telefoną.',
      quick: ['Nuoma iki 200 €', 'Tesla išperkamoji', 'Nuoma ar išperkamoji?', 'Nemokamas limitas', 'Įdiegti į telefoną']
    },
    ru: {
      greet: 'Привет! Я ассистент MOROZA. Назовите бюджет в неделю (например, «до 200 €») и что нужно: аренда, покупка или выкуп.',
      found: 'Нашёл {n} подходящих авто:', none: 'По таким условиям ничего нет. Попробуйте увеличить бюджет или выбрать другой тип двигателя.',
      plans: 'Автопарк может бесплатно разместить до 3 авто (Starter). Больше машин — Fleet Pro (39 €/мес., до 25 авто, 14 дней бесплатно) или Enterprise без лимита. Для водителей всё бесплатно. Тарифы — в разделе «Автопаркам».',
      docs: 'В кабинете видны сроки KASKO, TPVCA и техосмотра с цветовыми индикаторами: зелёный — действует, жёлтый — меньше 30 дней, красный — просрочено. Документы можно снять камерой в разделе «Документы».',
      install: 'iPhone: Safari → «Поделиться» → «На экран „Домой“». Android: Chrome → ⋮ → «Установить приложение». Открываю инструкцию.',
      contact: 'Пишите на info@moroza.lt или звоните +370 600 00000. Форма обратной связи — внизу страницы.',
      register: 'Регистрация бесплатная: email, Google, iCloud или телефон. Открываю вход.',
      calc: 'Сравнение на 3 года: аренда по {r} €/нед. ≈ {rt} €, и машина не ваша. Выкуп по {b} €/нед. ≈ {bt} €, а в конце авто ваше. Разница в неделю — {d} €.',
      fallback: 'Я могу: подобрать авто под бюджет, сравнить аренду и выкуп, рассказать о тарифах, напоминаниях о страховке / ТО и установке на телефон.',
      quick: ['Аренда до 200 €', 'Tesla в выкуп', 'Аренда или выкуп?', 'Бесплатный лимит', 'Установить на телефон']
    },
    en: {
      greet: 'Hi! I am the MOROZA assistant. Tell me your weekly budget (e.g. “up to €200”) and what you need: rent, buy or rent-to-own.',
      found: 'I found {n} matching cars:', none: 'Nothing matches those criteria. Try a higher budget or another powertrain.',
      plans: 'Fleets can list up to 3 cars for free (Starter). For more cars — Fleet Pro (€39/mo, up to 25 cars, 14 days free) or Enterprise with no limit. Everything is free for drivers. See plans under “For fleets”.',
      docs: 'Your dashboard shows KASKO, TPVCA and inspection deadlines with colour codes: green — valid, amber — under 30 days, red — expired. Snap documents with the camera in “Documents”.',
      install: 'iPhone: Safari → “Share” → “Add to Home Screen”. Android: Chrome → ⋮ → “Install app”. Opening the guide.',
      contact: 'Email info@moroza.lt or call +370 600 00000. The contact form is at the bottom of the page.',
      register: 'Sign-up is free: email, Google, iCloud or phone. Opening sign-in.',
      calc: '3-year comparison: renting at €{r}/wk ≈ €{rt} and the car is never yours. Rent-to-own at €{b}/wk ≈ €{bt} and the car is yours at the end. Weekly difference — €{d}.',
      fallback: 'I can match a car to your budget, compare renting vs rent-to-own, explain plans, insurance / inspection reminders and installing on your phone.',
      quick: ['Rent under €200', 'Tesla rent-to-own', 'Rent or rent-to-own?', 'Free limit', 'Install on phone']
    }
  };
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);

  function localAnswer(q) {
    const L = R[aLang];
    const text = q.toLowerCase();
    const budgetM = text.match(/(\d{2,5})/);
    const budget = budgetM ? Number(budgetM[1]) : null;

    if (KW.calc.test(text) || /(nuoma ar|rent or|аренда или)/i.test(text)) {
      const r = 190, b = 245, wk = 156;
      return { text: fill(L.calc, { r, b, rt: (r * wk).toLocaleString(), bt: (b * wk).toLocaleString(), d: b - r }) };
    }
    if (KW.install.test(text) && !KW.rent.test(text)) { setTimeout(() => window.APP.openModal('install'), 600); return { text: L.install }; }
    if (KW.plans.test(text) && !budget && !KW.rent.test(text) && !KW.buyout.test(text)) return { text: L.plans };
    if (KW.docs.test(text)) return { text: L.docs };
    if (KW.contact.test(text) && !KW.rent.test(text)) return { text: L.contact };
    if (KW.register.test(text) && !KW.rent.test(text)) { setTimeout(() => document.querySelector('[data-open="auth"][data-auth-mode="register"]')?.click(), 600); return { text: L.register }; }

    const wantsCar = KW.rent.test(text) || KW.buyout.test(text) || KW.sale.test(text) || KW.ev.test(text) || KW.hybrid.test(text) || KW.lpg.test(text) || KW.van.test(text) || budget || KW.price.test(text);
    if (wantsCar) {
      let list = API.listings.all().filter(c => c.status !== 'busy');
      if (KW.buyout.test(text)) list = list.filter(c => c.deal === 'buyout');
      else if (KW.sale.test(text)) list = list.filter(c => c.deal === 'sale');
      else if (KW.rent.test(text)) list = list.filter(c => c.deal === 'rent');
      if (KW.ev.test(text) && !KW.hybrid.test(text) && !KW.lpg.test(text)) list = list.filter(c => c.power === 'e');
      if (/tesla/i.test(text)) list = list.filter(c => c.brand === 'Tesla');
      if (KW.hybrid.test(text)) list = list.filter(c => c.power === 'pe' || c.power === 'peg');
      if (/prius|приус/i.test(text)) list = list.filter(c => c.model.startsWith('Prius'));
      if (KW.lpg.test(text)) list = list.filter(c => c.power === 'peg');
      if (KW.van.test(text)) list = list.filter(c => c.body === 'van');
      Object.keys(D.CATALOG).forEach(b => { if (new RegExp(b, 'i').test(text)) list = list.filter(c => c.brand === b); });
      if (budget) list = list.filter(c => c.price <= budget);
      list.sort((a, b) => a.price - b.price);
      if (!list.length) return { text: L.none };
      return { text: fill(L.found, { n: Math.min(list.length, 4) }), cars: list.slice(0, 4) };
    }
    if (KW.greet.test(text)) return { text: L.greet };
    return { text: L.fallback };
  }

  async function answer(q) {
    history.push({ role: 'user', content: q });
    if (API.assistant.remote) {
      try { const r = await API.assistant.ask(history.slice(-12), aLang); history.push({ role: 'assistant', content: r.text }); return r; }
      catch (e) { /* fallback to local engine */ }
    }
    const r = localAnswer(q);
    history.push({ role: 'assistant', content: r.text });
    return r;
  }

  // ---------- UI ----------
  function bubble(role, text, cars) {
    const el = document.createElement('div');
    el.className = 'msg ' + (role === 'me' ? 'me' : 'bot');
    el.textContent = text;
    if (cars && cars.length) {
      const box = document.createElement('div'); box.className = 'msg-cars';
      cars.forEach(c => {
        const b = document.createElement('button'); b.type = 'button';
        const price = c.deal === 'sale' ? c.price + ' €' : c.price + ' €' + t('unit.week');
        b.textContent = `${c.brand} ${c.model} ${c.year} · ${t('deal.' + c.deal)} · ${price}`;
        b.addEventListener('click', () => window.APP.openCar(c.id));
        box.appendChild(b);
      });
      el.appendChild(box);
    }
    log.appendChild(el); log.scrollTop = log.scrollHeight;
    return el;
  }

  function renderQuick() {
    const q = $('asQuick'); q.innerHTML = '';
    R[aLang].quick.forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.addEventListener('click', () => ask(s)); q.appendChild(b); });
  }

  async function ask(q) {
    q = String(q).trim().slice(0, 500);
    if (!q) return;
    bubble('me', q);
    const typing = document.createElement('div'); typing.className = 'msg bot typing'; typing.innerHTML = '<span></span><span></span><span></span>';
    log.appendChild(typing); log.scrollTop = log.scrollHeight;
    const r = await answer(q);
    await new Promise(res => setTimeout(res, 350));
    typing.remove();
    bubble('bot', r.text, r.cars);
    if (spokeByVoice) speak(r.text);
    spokeByVoice = false;
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SPEECH_LANG[aLang];
    const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(aLang));
    if (v) u.voice = v;
    u.rate = 1.02;
    speechSynthesis.speak(u);
  }

  function openPanel() {
    panel.classList.remove('hidden'); teaser.classList.add('hidden'); fab.setAttribute('aria-expanded', 'true');
    if (!log.children.length) bubble('bot', R[aLang].greet);
    input.focus({ preventScroll: true });
    API.LS.set('asSeen', Date.now());
  }
  function closePanel() { panel.classList.add('hidden'); fab.setAttribute('aria-expanded', 'false'); }
  function showTeaser(key) {
    if (!panel.classList.contains('hidden')) return;
    $('asTeaserText').textContent = t(key);
    teaser.classList.remove('hidden');
  }

  fab.addEventListener('click', () => panel.classList.contains('hidden') ? openPanel() : closePanel());
  $('asMinimize').addEventListener('click', closePanel);
  teaser.addEventListener('click', e => { if (e.target.closest('.as-teaser-close')) { teaser.classList.add('hidden'); e.stopPropagation(); return; } openPanel(); });
  $('asForm').addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });
  langSel.addEventListener('change', () => { aLang = langSel.value; renderQuick(); if (rec) rec.lang = SPEECH_LANG[aLang]; });
  document.addEventListener('langchange', e => { aLang = e.detail.lang; langSel.value = aLang; renderQuick(); if (rec) rec.lang = SPEECH_LANG[aLang]; });

  // ---------- voice input ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, listening = false;
  if (SR) {
    rec = new SR();
    rec.lang = SPEECH_LANG[aLang]; rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
    rec.onresult = e => {
      let txt = ''; let final = false;
      for (let i = e.resultIndex; i < e.results.length; i++) { txt += e.results[i][0].transcript; if (e.results[i].isFinal) final = true; }
      input.value = txt;
      if (final) { spokeByVoice = true; input.value = ''; ask(txt); }
    };
    rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') bubble('bot', t('as.micDenied')); };
    rec.onend = () => setListening(false);
  }
  function setListening(on) {
    listening = on; mic.setAttribute('aria-pressed', String(on));
    $('asStatus').textContent = on ? t('as.listening') : t('as.online');
  }
  mic.addEventListener('click', () => {
    if (!rec) { bubble('bot', t('as.noVoice')); input.focus(); return; } // fallback: обычный текстовый ввод
    if (listening) { rec.stop(); return; }
    try { rec.lang = SPEECH_LANG[aLang]; rec.start(); setListening(true); if ('speechSynthesis' in window) speechSynthesis.cancel(); }
    catch (e) { setListening(false); }
  });

  // ---------- auto-open on launch + 5-minute idle reminder ----------
  let idleTimer;
  function resetIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (panel.classList.contains('hidden')) showTeaser('as.remind');
      else bubble('bot', t('as.remind'));
      resetIdle();
    }, IDLE_MS);
  }
  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel'].forEach(ev => addEventListener(ev, resetIdle, { passive: true }));
  resetIdle();

  langSel.value = aLang;
  renderQuick();
  setTimeout(() => showTeaser('as.teaser'), 1800); // приветственная карточка при каждом запуске

  window.ASSISTANT = { open: openPanel, ask };
})();
