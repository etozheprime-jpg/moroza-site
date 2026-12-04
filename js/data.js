/* MOROZA — мок-данные. В продакшене приходят из API (см. js/api.js). */
(function () {
  'use strict';
  const day = 864e5;
  const iso = d => new Date(Date.now() + d * day).toISOString().slice(0, 10);

  // Каталог моделей (используется в фильтрах и форме объявления)
  const CATALOG = {
    Toyota: ['Prius', 'Prius Plus', 'Auris', 'bZ4X', 'Corolla', 'Camry', 'RAV4', 'Highlander'],
    Lexus: ['CT200h', 'ES300h', 'IS300h', 'RX450h', 'NX300h'],
    Chrysler: ['Pacifica'],
    Tesla: ['Model 3', 'Model Y', 'Model X', 'Model S']
  };

  // Силуэты: sedan / hatch / suv / van
  const BODY = {
    'Prius': 'hatch', 'Prius Plus': 'van', 'Auris': 'hatch', 'bZ4X': 'suv', 'Corolla': 'sedan', 'Camry': 'sedan', 'RAV4': 'suv', 'Highlander': 'suv',
    'CT200h': 'hatch', 'ES300h': 'sedan', 'IS300h': 'sedan', 'RX450h': 'suv', 'NX300h': 'suv', 'Pacifica': 'van',
    'Model 3': 'sedan', 'Model Y': 'suv', 'Model X': 'suv', 'Model S': 'sedan'
  };

  // color — цвет логотипа (монограмма), top — место в ТОП-3
  const FLEETS = [
    { id: 'f1', name: 'Neris Mobility', short: 'NM', color: '#2563EB', city: 'Vilnius', cars: 86, drivers: 112, rating: 4.9, reviews: 214, since: 2017, top: 1 },
    { id: 'f2', name: 'Baltic Drive Park', short: 'BD', color: '#0EA5E9', city: 'Vilnius', cars: 64, drivers: 80, rating: 4.8, reviews: 167, since: 2019, top: 2 },
    { id: 'f3', name: 'Gedimino Fleet', short: 'GF', color: '#6366F1', city: 'Kaunas', cars: 41, drivers: 55, rating: 4.7, reviews: 98, since: 2020, top: 3 },
    { id: 'f4', name: 'Žalgirio Auto', short: 'ŽA', color: '#16A34A', city: 'Kaunas', cars: 33, drivers: 38, rating: 4.6, reviews: 71, since: 2018 },
    { id: 'f5', name: 'Pajūrio Taksi Parkas', short: 'PT', color: '#0891B2', city: 'Klaipėda', cars: 27, drivers: 31, rating: 4.5, reviews: 52, since: 2021 },
    { id: 'f6', name: 'Šiaurės Ratai', short: 'ŠR', color: '#9333EA', city: 'Šiauliai', cars: 19, drivers: 22, rating: 4.5, reviews: 40, since: 2022 },
    { id: 'f7', name: 'Aukštaitijos Mobilumas', short: 'AM', color: '#EA580C', city: 'Panevėžys', cars: 15, drivers: 16, rating: 4.4, reviews: 27, since: 2022 },
    { id: 'f8', name: 'Vilniaus Elektra Fleet', short: 'VE', color: '#3B82F6', city: 'Vilnius', cars: 22, drivers: 29, rating: 4.4, reviews: 33, since: 2023 },
    { id: 'f9', name: 'Nemuno Ratai', short: 'NR', color: '#DB2777', city: 'Alytus', cars: 12, drivers: 14, rating: 4.3, reviews: 19, since: 2023 }
  ];

  // power: pe = Benzinas/Elektra, peg = Benzinas/Elektra/Dujos, e = Elektra
  // [brand, model, year, power, deal, price, mileage, status, fleetId, city, vip, deposit, termWeeks]
  const RAW = [
    ['Toyota', 'Prius', 2019, 'pe', 'rent', 165, 188000, 'available', 'f1', 'Vilnius', true, 300, 0],
    ['Tesla', 'Model 3', 2022, 'e', 'buyout', 245, 74000, 'available', 'f8', 'Vilnius', true, 1000, 156],
    ['Toyota', 'Corolla', 2021, 'pe', 'rent', 190, 96000, 'available', 'f2', 'Vilnius', false, 400, 0],
    ['Lexus', 'ES300h', 2020, 'pe', 'buyout', 230, 142000, 'reserved', 'f1', 'Vilnius', false, 800, 130],
    ['Toyota', 'Prius Plus', 2017, 'peg', 'rent', 150, 265000, 'available', 'f3', 'Kaunas', false, 250, 0],
    ['Tesla', 'Model Y', 2023, 'e', 'rent', 299, 38000, 'available', 'f8', 'Vilnius', false, 600, 0],
    ['Chrysler', 'Pacifica', 2021, 'pe', 'rent', 320, 82000, 'available', 'f2', 'Vilnius', false, 700, 0],
    ['Toyota', 'Camry', 2022, 'pe', 'sale', 23900, 118000, 'available', 'f4', 'Kaunas', false, 0, 0],
    ['Toyota', 'Auris', 2016, 'peg', 'buyout', 135, 248000, 'available', 'f5', 'Klaipėda', false, 300, 78],
    ['Lexus', 'CT200h', 2018, 'pe', 'sale', 13500, 176000, 'available', 'f6', 'Šiauliai', false, 0, 0],
    ['Toyota', 'RAV4', 2021, 'pe', 'buyout', 260, 101000, 'available', 'f1', 'Vilnius', false, 900, 156],
    ['Tesla', 'Model S', 2020, 'e', 'sale', 39900, 132000, 'available', 'f8', 'Vilnius', false, 0, 0],
    ['Toyota', 'bZ4X', 2023, 'e', 'rent', 275, 29000, 'available', 'f2', 'Vilnius', false, 500, 0],
    ['Lexus', 'IS300h', 2019, 'pe', 'rent', 210, 154000, 'busy', 'f3', 'Kaunas', false, 400, 0],
    ['Lexus', 'RX450h', 2020, 'pe', 'buyout', 340, 121000, 'available', 'f4', 'Kaunas', false, 1500, 156],
    ['Toyota', 'Highlander', 2021, 'pe', 'rent', 330, 88000, 'available', 'f1', 'Vilnius', false, 700, 0],
    ['Lexus', 'NX300h', 2018, 'pe', 'sale', 21500, 163000, 'available', 'f7', 'Panevėžys', false, 0, 0],
    ['Tesla', 'Model X', 2021, 'e', 'buyout', 420, 96000, 'reserved', 'f8', 'Vilnius', false, 2000, 156],
    ['Toyota', 'Prius', 2016, 'peg', 'buyout', 145, 301000, 'available', 'f5', 'Klaipėda', false, 300, 104],
    ['Toyota', 'Corolla', 2020, 'peg', 'sale', 12900, 158000, 'available', 'f6', 'Šiauliai', false, 0, 0],
    ['Toyota', 'Prius', 2018, 'peg', 'rent', 155, 214000, 'available', 'f4', 'Kaunas', false, 250, 0],
    ['Toyota', 'Prius', 2020, 'pe', 'buyout', 195, 152000, 'available', 'f2', 'Vilnius', false, 500, 130],
    ['Toyota', 'Corolla', 2022, 'pe', 'buyout', 225, 64000, 'available', 'f1', 'Vilnius', false, 700, 156],
    ['Lexus', 'CT200h', 2017, 'peg', 'rent', 160, 231000, 'available', 'f5', 'Klaipėda', false, 300, 0],
    ['Tesla', 'Model 3', 2021, 'e', 'rent', 260, 98000, 'available', 'f8', 'Vilnius', false, 600, 0],
    ['Toyota', 'Camry', 2021, 'pe', 'buyout', 250, 109000, 'available', 'f3', 'Kaunas', false, 800, 156],
    ['Toyota', 'Auris', 2017, 'peg', 'rent', 140, 239000, 'available', 'f7', 'Panevėžys', false, 250, 0],
    ['Chrysler', 'Pacifica', 2020, 'pe', 'buyout', 295, 121000, 'available', 'f9', 'Alytus', false, 900, 156],
    ['Toyota', 'bZ4X', 2023, 'e', 'buyout', 310, 41000, 'available', 'f8', 'Vilnius', false, 1200, 156]
  ];

  const LISTINGS = RAW.map((r, i) => ({
    id: 'c' + (i + 1),
    brand: r[0], model: r[1], year: r[2], power: r[3], deal: r[4], price: r[5], mileage: r[6],
    status: r[7], fleetId: r[8], city: r[9], vip: r[10], deposit: r[11], termWeeks: r[12],
    body: BODY[r[1]],
    createdAt: Date.now() - i * 5.3 * 36e5,
    kasko: iso(20 + (i * 37) % 300), tpvca: iso(10 + (i * 53) % 330), ta: iso(-5 + (i * 41) % 360)
  }));


  // Отзывы. demo:true — демонстрационные примеры для макета; в продакшене приходят из GET /reviews
  // (только от пользователей с подтверждённой арендой/выкупом, после модерации).
  const REVIEWS = [
    { name: 'Tomas K.', city: 'Vilnius', deal: 'buyout', car: 'Toyota Prius 2019', rating: 5, months: 26, demo: true,
      text: { lt: 'Per dvejus metus išsipirkau Prius. Kabinete visada mačiau, kiek liko — jokių netikėtumų.', ru: 'За два года выкупил Prius. В кабинете всегда видел, сколько осталось — без сюрпризов.', en: 'Bought out my Prius in two years. The dashboard always showed what was left — no surprises.' } },
    { name: 'Olga M.', city: 'Vilnius', deal: 'rent', car: 'Chrysler Pacifica 2021', rating: 5, months: 8, demo: true,
      text: { lt: 'Ieškojau 7 vietų automobilio — radau per vieną vakarą. Kaina tokia pati kaip skelbime.', ru: 'Искала 7-местную машину — нашла за один вечер. Цена такая же, как в объявлении.', en: 'Needed a 7-seater and found one in a single evening. The price matched the listing.' } },
    { name: 'Andrius P.', city: 'Kaunas', deal: 'rent', car: 'Toyota Corolla 2021', rating: 4, months: 5, demo: true,
      text: { lt: 'Patogu, kad priminimai apie TA ateina į telefoną. Neberašau terminų ant lapelio.', ru: 'Удобно, что напоминания о техосмотре приходят на телефон. Больше не пишу сроки на бумажке.', en: 'Handy that inspection reminders come to my phone. No more writing dates on paper.' } },
    { name: 'Sergej V.', city: 'Vilnius', deal: 'buyout', car: 'Tesla Model 3 2022', rating: 5, months: 14, demo: true,
      text: { lt: 'Išperkamoji Tesla — mažesnės kuro išlaidos, o įmoka aiški. Asistentas padėjo palyginti variantus.', ru: 'Tesla в выкуп — меньше расходов на топливо, платёж понятный. Ассистент помог сравнить варианты.', en: 'A rent-to-own Tesla — lower fuel costs and a clear payment. The assistant helped compare options.' } },
    { name: 'Rokas Ž.', city: 'Klaipėda', deal: 'rent', car: 'Toyota Prius Plus 2017', rating: 5, months: 11, demo: true,
      text: { lt: 'Dujos + hibridas — savaitė kainuoja mažiau. Autoparkas atsakė per valandą.', ru: 'Газ + гибрид — неделя обходится дешевле. Автопарк ответил за час.', en: 'LPG plus hybrid makes the week cheaper. The fleet replied within an hour.' } },
    { name: 'Ieva S.', city: 'Kaunas', deal: 'buyout', car: 'Toyota RAV4 2021', rating: 4, months: 9, demo: true,
      text: { lt: 'Patiko, kad sutarties grafikas matomas iš anksto. Dokumentus nufotografavau tiesiog telefonu.', ru: 'Понравилось, что график договора виден заранее. Документы просто сфотографировала телефоном.', en: 'I liked seeing the contract schedule up front. I just snapped my documents with my phone.' } }
  ];

  // Тарифы (публичные). Доп. услуги — внутренняя монетизация, на сайте не показываются.
  const PLANS = [
    { id: 'starter', nameKey: 'plan.starter', descKey: 'plan.starterD', price: 0, slots: 3, features: ['plan.s1', 'plan.s2', 'plan.s3', 'plan.s4'] },
    { id: 'pro', nameKey: 'plan.pro', descKey: 'plan.proD', price: 39, trial: true, slots: 25, featured: true, features: ['plan.p1', 'plan.p2', 'plan.p3', 'plan.p4', 'plan.p5'] },
    { id: 'ent', nameKey: 'plan.ent', descKey: 'plan.entD', price: 149, from: true, slots: Infinity, features: ['plan.e1', 'plan.e2', 'plan.e3', 'plan.e4', 'plan.e5'] }
  ];
  const ADDONS = [
    { id: 'slot', t: 'addon.slot', d: 'addon.slotD', price: '4,99 €', unit: 'unit.month' },
    { id: 'vip', t: 'addon.vip', d: 'addon.vipD', price: '9,99 €' },
    { id: 'top3', t: 'addon.top3', d: 'addon.top3D', price: '99 €', unit: 'unit.month', from: true },
    { id: 'lead', t: 'addon.lead', d: 'addon.leadD', price: '2 € / 15 €' },
    { id: 'storage', t: 'addon.storage', d: 'addon.storageD', price: '2,99 €', unit: 'unit.month' },
    { id: 'alerts', t: 'addon.alerts', d: 'addon.alertsD', price: '14 €', unit: 'unit.month' },
    { id: 'fee', t: 'addon.fee', d: 'addon.feeD', price: '1,5 %' }
  ];

  // Мок для кабинета водителя
  const DRIVER = {
    carId: 'c2', plate: 'MRZ 022', mode: 'buyout', weekly: 245, weeksPaid: 61, termWeeks: 156,
    mileageStart: 74000, mileageNow: 112480, mileageLimitWeek: 2500,
    kasko: iso(23), tpvca: iso(140), ta: iso(-3),
    payments: [
      { date: iso(3), amount: 245, status: 'due' },
      { date: iso(-4), amount: 245, status: 'paid' },
      { date: iso(-11), amount: 245, status: 'paid' },
      { date: iso(-18), amount: 245, status: 'paid' },
      { date: iso(-25), amount: 245, status: 'paid' }
    ]
  };

  // Мок для кабинета автопарка
  const FLEET_CARS = [
    ['LKA 101', 'Toyota Prius', 'Jonas P.', 'onLine', 160, 45, 200],
    ['LKA 102', 'Toyota Corolla', 'Andrius K.', 'onLine', 12, -2, 88],
    ['LKA 103', 'Lexus ES300h', 'Dmitrij S.', 'service', 75, 210, 25],
    ['LKA 104', 'Tesla Model 3', 'Marius V.', 'onLine', 300, 18, 140],
    ['LKA 105', 'Toyota RAV4', '—', 'free', 5, 90, -12],
    ['LKA 106', 'Chrysler Pacifica', 'Olga M.', 'onLine', 220, 260, 330],
    ['LKA 107', 'Toyota Prius Plus', 'Tomas Ž.', 'onLine', 29, 31, 9],
    ['LKA 108', 'Tesla Model Y', 'Igor B.', 'onLine', 180, 175, 365]
  ].map(r => ({ plate: r[0], car: r[1], driver: r[2], status: r[3], kasko: iso(r[4]), tpvca: iso(r[5]), ta: iso(r[6]) }));

  const LEADS = [
    { name: 'Rokas', car: 'Toyota Prius 2019', deal: 'rent', when: iso(-0.2) },
    { name: 'Sergej', car: 'Tesla Model 3 2022', deal: 'buyout', when: iso(-1) },
    { name: 'Ieva', car: 'Toyota RAV4 2021', deal: 'buyout', when: iso(-2) }
  ];


  // Типы документов. ltsa:true — показывать в режиме «LTSA patikra» (ориентировочный список, уточняется у LTSA и автопарка)
  const DOC_TYPES = [
    { id: 'license', key: 'doc.license', ltsa: true, scope: 'driver' },
    { id: 'id', key: 'doc.id', ltsa: true, scope: 'driver' },
    { id: 'permit', key: 'doc.permit', ltsa: true, scope: 'driver' },
    { id: 'activity', key: 'doc.activity', ltsa: true, scope: 'driver' },
    { id: 'reg', key: 'doc.reg', ltsa: true, scope: 'car' },
    { id: 'tpvca', key: 'doc.tpvca', ltsa: true, scope: 'car', expires: true },
    { id: 'ta', key: 'doc.ta', ltsa: true, scope: 'car', expires: true },
    { id: 'contract', key: 'doc.contract', ltsa: true, scope: 'car' },
    { id: 'trips', key: 'doc.trips', ltsa: true, scope: 'driver' },
    { id: 'kasko', key: 'doc.kasko', scope: 'car', expires: true },
    { id: 'act', key: 'doc.act', scope: 'car' },
    { id: 'other', key: 'doc.other', scope: 'driver' }
  ];

  // Демо-данные админки
  const ADMIN = {
    users: [
      ['Tomas K.', 'tomas.k@pastas.lt', 'driver', 'starter', -410], ['Neris Mobility', 'info@nerismobility.lt', 'fleet', 'ent', -720],
      ['Olga M.', 'olga.m@pastas.lt', 'driver', 'starter', -240], ['Baltic Drive Park', 'office@balticdrive.lt', 'fleet', 'pro', -530],
      ['Andrius P.', 'andrius.p@pastas.lt', 'driver', 'starter', -150], ['Gedimino Fleet', 'fleet@gedimino.lt', 'fleet', 'pro', -380],
      ['Sergej V.', 'sergej.v@pastas.lt', 'driver', 'starter', -95], ['Žalgirio Auto', 'auto@zalgirio.lt', 'fleet', 'pro', -300],
      ['Ieva S.', 'ieva.s@pastas.lt', 'driver', 'starter', -60], ['Nemuno Ratai', 'labas@nemunoratai.lt', 'fleet', 'starter', -12]
    ].map((r, i) => ({ id: 'u' + (i + 1), name: r[0], email: r[1], role: r[2], plan: r[3], created: iso(r[4]) })),
    revenue: [1180, 1340, 1520, 1610, 1890, 2140] // € по месяцам (демо)
  };
  const SETTINGS_DEFAULT = { freeSlots: 3, proPrice: 39, entPrice: 149, trialDays: 14 };

  window.MOROZA_DATA = { CATALOG, BODY, FLEETS, LISTINGS, PLANS, ADDONS, DRIVER, FLEET_CARS, LEADS, REVIEWS, DOC_TYPES, ADMIN, SETTINGS_DEFAULT, FREE_SLOTS: 3 };
})();
