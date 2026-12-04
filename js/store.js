/* MOROZA data layer. Demo backend = localStorage in this browser.
   To go live, replace load()/save() with calls to a real API (Supabase, Firebase, own server). */
(function () {
  var KEY = 'moroza.v2', DAY = 864e5, HOUR = 36e5, now = Date.now();
  function seed() {
    var fleets = [
      ['f1', 'Baltic Drive Fleet', 'Vilnius', 4.9, 4.9, 4.8, 5.0, 2022],
      ['f2', 'Neris Auto Parkas', 'Vilnius', 4.8, 4.9, 4.6, 4.9, 2023],
      ['f3', 'Kauno Taksi Flota', 'Kaunas', 4.7, 4.8, 4.7, 4.7, 2023],
      ['f4', 'Gintaro Automobiliai', 'Klaipėda', 4.5, 4.4, 4.6, 4.5, 2024],
      ['f5', 'Vilnius Hybrid Park', 'Vilnius', 4.4, 4.5, 4.2, 4.6, 2024],
      ['f6', 'Žaliakalnio Flota', 'Kaunas', 4.3, 4.2, 4.4, 4.3, 2024],
      ['f7', 'Pajūrio Nuoma', 'Klaipėda', 4.1, 4.3, 4.0, 4.2, 2025]
    ].map(function (f) {
      return { id: f[0], name: f[1], city: f[2], verified: true, since: f[7], reviewsCount: 12,
        metrics: { a: f[3], b: f[4], c: f[5], d: f[6] } };
    });
    var PL = { c1: 'KLM 482', c2: 'JNR 915', c3: 'HBT 307', c4: 'LGA 641', c5: 'MDV 258', c6: 'KZE 730', c7: 'JPO 164', c8: 'LRS 829', c9: 'HUK 476', c10: 'MEV 003', c11: 'KBD 591', c12: 'JTC 348' };
    var C = function (id, fl, make, model, year, fuel, city, km, color, deals, rent, dep, bp, bm, rate, sale, st, age, pl) {
      return { id: id, fleetId: fl, make: make, model: model, year: year, fuel: fuel, gearbox: 'auto', city: city, mileage: km,
        color: color, deals: deals, rentWeek: rent, deposit: dep, buyoutPrice: bp, buyoutMonths: bm, rate: rate, salePrice: sale,
        status: st, approved: true, demo: true, plate: PL[id], created: now - age * HOUR, platforms: pl || ['Bolt', 'Uber'] };
    };
    var cars = [
      C('c1', 'f1', 'Toyota', 'Prius', 2017, 'lpg', 'Vilnius', 212000, '#2F6BFF', ['rent', 'buyout'], 135, 200, 9800, 24, 9, 0, 'free', 0.03),
      C('c2', 'f1', 'Toyota', 'Corolla', 2020, 'hybrid', 'Vilnius', 128000, '#E8EAF2', ['rent', 'buyout', 'sale'], 179, 300, 15900, 36, 8, 14900, 'free', 0.6),
      C('c3', 'f2', 'Toyota', 'Camry', 2019, 'hybrid', 'Vilnius', 164000, '#8B5CF6', ['rent', 'buyout'], 219, 400, 18500, 36, 9, 0, 'free', 2, ['Bolt', 'Uber', 'Business']),
      C('c4', 'f3', 'Škoda', 'Octavia', 2019, 'diesel', 'Kaunas', 189000, '#22E3A1', ['rent', 'sale'], 149, 250, 0, 0, 0, 11400, 'free', 5),
      C('c5', 'f2', 'Toyota', 'Auris', 2016, 'hybrid', 'Vilnius', 236000, '#C9CEDD', ['rent', 'buyout'], 129, 200, 8400, 24, 10, 0, 'free', 9),
      C('c6', 'f4', 'Kia', 'Niro', 2020, 'hybrid', 'Klaipėda', 117000, '#3FD0FF', ['rent', 'buyout'], 189, 300, 16800, 36, 8, 0, 'free', 20),
      C('c7', 'f5', 'Toyota', 'Prius+', 2015, 'lpg', 'Vilnius', 268000, '#F2F3F7', ['rent'], 139, 200, 0, 0, 0, 0, 'free', 31, ['Bolt', 'Uber', 'XL']),
      C('c8', 'f3', 'Volkswagen', 'Passat', 2018, 'diesel', 'Kaunas', 201000, '#5B6BFF', ['buyout', 'sale'], 0, 0, 12900, 30, 9, 11900, 'free', 52),
      C('c9', 'f6', 'Hyundai', 'Ioniq', 2019, 'hybrid', 'Kaunas', 143000, '#B48CFF', ['rent', 'buyout'], 165, 250, 13900, 30, 9, 0, 'free', 74),
      C('c10', 'f7', 'Tesla', 'Model 3', 2020, 'ev', 'Klaipėda', 98000, '#101425', ['rent', 'sale'], 289, 600, 0, 0, 0, 23900, 'free', 120, ['Bolt', 'Uber', 'Comfort']),
      C('c11', 'f1', 'Toyota', 'Prius', 2018, 'lpg', 'Vilnius', 187000, '#22E3A1', ['buyout'], 0, 300, 11200, 24, 9, 0, 'buyout', 1440),
      C('c12', 'f1', 'Toyota', 'C-HR', 2019, 'hybrid', 'Vilnius', 131000, '#FF8A5B', ['rent'], 185, 300, 0, 0, 0, 0, 'rented', 960)
    ];
    var users = [
      { id: 'u1', email: 'admin@moroza.lt', role: 'admin', name: 'MOROZA Admin', verified: true, created: now - 200 * DAY },
      { id: 'u2', email: 'vairuotojas@demo.lt', role: 'driver', name: 'Tomas Demo', phone: '+370 600 00001', city: 'Vilnius', verified: true,
        metrics: { a: 4.9, b: 4.7, c: 4.8 }, reviewsCount: 3, docs: { license: 'ok', id: 'ok', permit: 'ok' }, favs: ['c3'], created: now - 120 * DAY },
      { id: 'u3', email: 'parkas@demo.lt', role: 'fleet', name: 'Rasa Demo', phone: '+370 600 00002', fleetId: 'f1', verified: true, created: now - 150 * DAY },
      { id: 'u4', email: 'naujas@demo.lt', role: 'driver', name: 'Andrius Naujokas', city: 'Kaunas', verified: false,
        metrics: { a: 4.2, b: 4.0, c: 4.0 }, reviewsCount: 0, docs: { license: 'pending', id: 'pending', permit: 'none' }, favs: [], created: now - 3 * DAY },
      { id: 'u5', email: 'ruta@demo.lt', role: 'driver', name: 'Rūta Pavyzdė', city: 'Vilnius', verified: true,
        metrics: { a: 4.6, b: 4.8, c: 4.5 }, reviewsCount: 2, docs: { license: 'ok', id: 'ok', permit: 'ok' }, favs: [], created: now - 80 * DAY }
    ];
    var paid = [];
    for (var i = 0; i < 8; i++) paid.push({ date: now - (56 - i * 7) * DAY, amount: 112 });
    var contracts = [
      { id: 'k1', carId: 'c11', driverId: 'u2', fleetId: 'f1', type: 'buyout', start: now - 60 * DAY, months: 24, weekly: 112, total: 11684, down: 300, paid: paid, active: true },
      { id: 'k2', carId: 'c12', driverId: 'u5', fleetId: 'f1', type: 'rent', start: now - 40 * DAY, months: 0, weekly: 185, total: 0, down: 300,
        paid: [1, 2, 3, 4, 5].map(function (n) { return { date: now - (40 - n * 7) * DAY, amount: 185 }; }), active: true }
    ];
    var apps = [
      { id: 'a1', carId: 'c1', driverId: 'u4', fleetId: 'f1', type: 'rent', status: 'new', msg: 'Dirbu su Bolt 2 metus, ieškau automobilio ilgam laikui.', created: now - 1 * DAY },
      { id: 'a2', carId: 'c2', driverId: 'u5', fleetId: 'f1', type: 'buyout', status: 'new', msg: '', created: now - 2 * DAY }
    ];
    var stories = [
      { id: 's1', color: '#1463FF', car: 'Toyota Prius 2016', months: 24, weekly: 105, author: 'Mantas, Bolt, Vilnius', quote: {
        lt: 'Nuomodavau už panašią sumą ir nieko neturėjau. Čia po dvejų metų automobilis perrašytas man.',
        ru: 'Раньше платил столько же за аренду и ничего не имел. Здесь через два года авто переписали на меня.',
        en: 'I used to pay the same for rent and owned nothing. Here the car was registered to me after two years.' } },
      { id: 's2', color: '#C9CEDD', car: 'Toyota Corolla 2019', months: 36, weekly: 128, author: 'Olga, Uber, Kaunas', quote: {
        lt: 'Iš karto mačiau galutinę kainą ir permoką. Jokių staigmenų pasirašant sutartį.',
        ru: 'Сразу видела итоговую цену и переплату. Никаких сюрпризов при подписании договора.',
        en: 'I saw the final price and markup upfront. No surprises when signing the contract.' } },
      { id: 's3', color: '#0B8F63', car: 'Škoda Octavia 2018', months: 30, weekly: 118, author: 'Darius, pervežimai, Klaipėda', quote: {
        lt: 'Geras reitingas sumažino užstatą. Mokėjimų grafikas visada telefone.',
        ru: 'Хороший рейтинг снизил залог. График платежей всегда в телефоне.',
        en: 'A good rating lowered my deposit. The payment schedule is always on my phone.' } }
    ];
    var expenses = [
      { id: 'e1', ownerId: 'u2', carId: 'c11', title: 'Alyvos keitimas', cat: 'service', amount: 85, date: now - 21 * DAY },
      { id: 'e2', ownerId: 'u2', carId: 'c11', title: 'Dujos', cat: 'fuel', amount: 42, date: now - 3 * DAY },
      { id: 'e3', ownerId: 'u3', carId: 'c12', title: 'Padangų keitimas', cat: 'tyres', amount: 60, date: now - 12 * DAY }
    ];
    return { v: 2, expenses: expenses, fleets: fleets, cars: cars, users: users, contracts: contracts, apps: apps, stories: stories, messages: [], session: null,
      settings: { phone: '+370 600 777 99', email: 'info@moroza.lt', address: 'Konstitucijos pr. 21, Vilnius', hours: 'I–V 9:00–19:00, VI 10:00–15:00', moderation: true }, seq: 100 };
  }
  var db = null;
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) { var d = JSON.parse(raw); if (d && d.v === 2) return d; } } catch (e) {}
    return seed();
  }
  db = load();
  var S = {
    get db() { return db; },
    save: function () { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} },
    reset: function () { db = seed(); S.save(); },
    id: function (p) { db.seq++; return p + db.seq; },
    me: function () { return db.session ? db.users.find(function (u) { return u.id === db.session; }) || null : null; },
    user: function (id) { return db.users.find(function (u) { return u.id === id; }); },
    fleet: function (id) { return db.fleets.find(function (f) { return f.id === id; }); },
    car: function (id) { return db.cars.find(function (c) { return c.id === id; }); },
    /* Ratings: weighted 0..5 */
    fleetRating: function (f) { var m = f.metrics; return m.a * 0.4 + m.b * 0.25 + m.c * 0.2 + m.d * 0.15; },
    driverRating: function (u) { var m = u.metrics || { a: 4, b: 4, c: 4 }; return m.a * 0.4 + m.b * 0.25 + m.c * 0.2 + (u.verified ? 5 : 2.5) * 0.15; },
    calc: function (price, down, months, rate) {
      var base = Math.max(0, price - down), total = base * (1 + rate / 100 * months / 12), weeks = months * 52 / 12;
      return { weekly: weeks ? total / weeks : 0, total: total + down, over: total - base };
    }
  };
  window.S = S;
})();
