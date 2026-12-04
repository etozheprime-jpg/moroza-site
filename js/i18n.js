/* MOROZA — i18n (LT default, RU, EN). Ключи плоские: "section.key". */
(function () {
  'use strict';

  const DICT = {
    lt: {
      'a11y.skip': 'Pereiti prie turinio',
      'nav.home': 'Pradžia', 'nav.listings': 'Skelbimai', 'nav.fleets': 'Autoparkai', 'nav.game': 'Žaidimas',
      'nav.about': 'Apie mus', 'nav.benefits': 'Nauda', 'nav.contacts': 'Kontaktai',
      'nav.login': 'Prisijungti', 'nav.register': 'Registruotis', 'nav.cabinet': 'Kabinetas',
      'hero.eyebrow': 'Lietuva · Bolt · Uber · Taksi',
      'hero.title': 'Automobilis darbui taksi — <span class="accent">be paslėptų sąlygų</span>',
      'hero.lead': 'MOROZA sujungia vairuotojus ir autoparkus: nuoma, pardavimas ir išperkamoji nuoma su skaidriomis kainomis, draudimo ir techninės apžiūros priminimais.',
      'cta.rent': 'Nuoma', 'cta.buy': 'Pirkimas', 'cta.buyout': 'Išperkamoji nuoma',
      'auth.quickTitle': 'Greitas prisijungimas',
      'auth.quickText': 'Registracija atveria visus autoparkus, kontaktus ir asmeninį kabinetą.',
      'auth.emailPh': 'jusu@pastas.lt', 'auth.continueEmail': 'Tęsti su el. paštu', 'auth.or': 'arba', 'auth.phone': 'Telefonas',
      'auth.title': 'Prisijungimas', 'auth.magic': 'Atsiųsime vienkartinę prisijungimo nuorodą — slaptažodžio nereikia.',
      'auth.sendSms': 'Gauti SMS kodą', 'auth.badEmail': 'Įveskite teisingą el. pašto adresą', 'auth.badPhone': 'Įveskite numerį formatu +370 6xx xxxxx',
      'auth.welcome': 'Sveiki prisijungę! (demo režimas)', 'auth.demoProvider': 'Demo: {p} prisijungimas imituojamas. Gamyboje — OAuth per backend.',
      'pwa.howTo': 'Kaip įdiegti į telefono ekraną?', 'pwa.title': 'Įdiekite MOROZA į telefono ekraną', 'pwa.installNow': 'Įdiegti dabar',
      'pwa.ios1': 'Atidarykite moroza.lt naršyklėje Safari', 'pwa.ios2': 'Apačioje bakstelėkite „Bendrinti“', 'pwa.ios3': 'Pasirinkite „Pridėti prie pradžios ekrano“', 'pwa.ios4': 'Bakstelėkite „Pridėti“ — MOROZA atsiras tarp programėlių',
      'pwa.and1': 'Atidarykite moroza.lt naršyklėje Chrome', 'pwa.and2': 'Bakstelėkite meniu ⋮ viršuje dešinėje', 'pwa.and3': 'Pasirinkite „Įdiegti programą“ arba „Pridėti prie pradžios ekrano“', 'pwa.and4': 'Patvirtinkite — kabinetas atsidarys kaip programėlė',
      'pwa.desk1': 'Atidarykite moroza.lt naršyklėje Chrome arba Edge', 'pwa.desk2': 'Adreso juostoje spustelėkite įdiegimo piktogramą', 'pwa.desk3': 'Spustelėkite „Įdiegti“',
      'pwa.why': 'Vairuotojas mato savo automobilį, mokėjimus ir terminus; autoparkas — visus automobilius linijoje, draudimus ir TA.',
      'pwa.installed': 'Programėlė įdiegta', 'pwa.offline': 'Neprisijungta — rodoma išsaugota versija', 'pwa.update': 'Yra nauja versija — atnaujinti?',
      'listings.eyebrow': 'Šviežiausi pasiūlymai', 'listings.title': 'Nauji skelbimai', 'listings.count': 'Rasta: {n}', 'listings.empty': 'Pagal filtrus automobilių nerasta',
      'filter.all': 'Visi', 'filter.brand': 'Markė', 'filter.model': 'Modelis', 'filter.power': 'Variklis', 'filter.sortNew': 'Naujausi', 'filter.sortPrice': 'Pigiausi', 'filter.sortYear': 'Naujesni metai', 'filter.reset': 'Išvalyti',
      'deal.rent': 'Nuoma', 'deal.sale': 'Pardavimas', 'deal.buyout': 'Išperkamoji',
      'power.hybrid': 'Hybrid', 'power.phev': 'Plug-in Hybrid', 'power.ev': 'EV', 'power.lpg': 'LPG-ready',
      'status.available': 'Laisvas', 'status.reserved': 'Rezervuotas', 'status.busy': 'Linijoje',
      'unit.week': '/sav.', 'unit.month': '/mėn.', 'unit.km': 'km', 'unit.weeks': 'sav.',
      'car.year': 'Metai', 'car.mileage': 'Rida', 'car.power': 'Variklis', 'car.deal': 'Sandoris', 'car.city': 'Miestas', 'car.fleet': 'Autoparkas',
      'car.kasko': 'KASKO iki', 'car.tpvca': 'TPVCA iki', 'car.ta': 'TA iki', 'car.deposit': 'Užstatas', 'car.term': 'Terminas',
      'car.contact': 'Kontaktai', 'car.contactLocked': 'Kontaktai matomi registruotiems naudotojams', 'car.apply': 'Pateikti užklausą', 'car.calc': 'Išperkamosios nuomos skaičiuoklė',
      'car.weekly': 'Savaitinė įmoka', 'car.total': 'Iš viso', 'car.platforms': 'Tinka: Bolt, Uber, Forus', 'car.applied': 'Užklausa išsiųsta autoparkui',
      'fleets.eyebrow': 'Reitingas', 'fleets.title': 'TOP-3 autoparkai', 'fleets.text': 'Kiti autoparkai matomi tik registruotiems naudotojams.', 'fleets.unlock': 'Registruotis ir atrakinti visus',
      'fleets.cars': 'automobiliai', 'fleets.rating': 'reitingas', 'fleets.drivers': 'vairuotojai', 'fleets.view': 'Žiūrėti automobilius', 'fleets.hidden': 'Paslėptas autoparkas', 'fleets.allOpen': 'Visi autoparkai atrakinti',
      'game.title': 'Taxi Rush', 'game.text': 'Venkite kamščių ir baudų, rinkite užsakymus ir įkrovimo bonusus. Surinkite 300 taškų — gausite promo kodą pirmam VIP skelbimui.',
      'game.order': 'Užsakymas +10', 'game.bolt': 'Kuras / įkrova +25', 'game.jam': 'Kamštis — gyvybė', 'game.fine': 'Bauda −30',
      'game.controls': 'Valdymas: ← → / A D arba perbraukite ekraną.', 'game.records': 'Rekordai', 'game.start': 'Pasiruošę pamainai?', 'game.play': 'Pradėti', 'game.again': 'Dar kartą',
      'game.over': 'Pamaina baigta!\nTaškai: {s}', 'game.promo': 'Jūsų promo kodas:', 'game.noRecords': 'Kol kas rekordų nėra', 'game.empty': 'Baterija išseko!',
      'about.eyebrow': 'Apie MOROZA', 'about.title': 'Skaidrus taksi automobilių rinkos standartas',
      'about.p1': 'MOROZA gimė Vilniuje iš paprasto klausimo: kodėl vairuotojas negali iš anksto žinoti tikrųjų automobilio išlaidų, o autoparkas — kas, kur ir kada turi atnaujinti draudimą?',
      'about.p2': 'Mes sujungiame skelbimus, sutartis, dokumentus ir terminus vienoje vietoje. Jokių paslėptų mokesčių, aiškūs savaitiniai įkainiai ir išperkamosios nuomos grafikai.',
      'about.m1t': 'Misija', 'about.m1': 'Kad kiekvienas vairuotojas dirbtų su patikimu automobiliu ir aiškia sutartimi.',
      'about.m2t': 'Skaidrumas', 'about.m2': 'Visa kaina, užstatas, ridos limitai ir draudimas matomi prieš skambutį.',
      'about.m3t': 'Technologijos', 'about.m3': 'PWA, dokumentų skenavimas kamera, terminų priminimai ir DI asistentas trimis kalbomis.',
      'benefits.eyebrow': 'Nauda', 'benefits.title': 'Ką gauna vairuotojai ir autoparkai',
      'benefits.d1': 'Skaidri nuoma ir išperkamoji nuoma su grafiku', 'benefits.d2': 'Mokėjimų, ridos ir išlaidų kontrolė', 'benefits.d3': 'KASKO / TPVCA ir TA terminų priminimai', 'benefits.d4': 'Dokumentai telefone — nufotografuokite kamera', 'benefits.d5': 'Registracija ir paieška nemokamai',
      'benefits.f1': 'Visi automobiliai linijoje ir kas vairuoja', 'benefits.f2': 'Draudimo ir TA spalviniai indikatoriai visam parkui', 'benefits.f3': 'Mastelis: nuo 3 nemokamų iki neriboto skaičiaus', 'benefits.f4': 'Monetizacija: nuoma, pardavimas, išperkamoji', 'benefits.f5': 'Greita vairuotojų paieška ir patvirtinti kontaktai',
      'role.driver': 'Vairuotojas', 'role.fleet': 'Autoparkas',
      'pricing.title': 'Planai autoparkams', 'pricing.month': '/mėn.', 'pricing.choose': 'Pasirinkti', 'pricing.current': 'Dabartinis planas', 'pricing.popular': 'Populiariausias',
      'pricing.activated': 'Planas „{p}“ aktyvuotas (demo). Gamyboje — apmokėjimas per Stripe / Paysera.',
      'plan.starter': 'Starter', 'plan.pro': 'Fleet Pro', 'plan.ent': 'Enterprise',
      'plan.s1': 'Iki 3 automobilių nemokamai', 'plan.s2': 'Bazinis skelbimas', 'plan.s3': 'Terminų priminimai', 'plan.s4': '500 MB dokumentams',
      'plan.p1': 'Iki 25 automobilių', 'plan.p2': '2 VIP iškėlimai per mėnesį', 'plan.p3': 'Vairuotojų kontaktai be papildomo mokesčio', 'plan.p4': 'Analitika ir el. pašto / push įspėjimai', 'plan.p5': '10 GB dokumentams',
      'plan.e1': 'Neribotas automobilių skaičius', 'plan.e2': 'API ir integracijos (Bolt Fleet, apskaita)', 'plan.e3': 'Asmeninis vadybininkas', 'plan.e4': 'Prioritetas TOP-3 aukcione', 'plan.e5': '100 GB dokumentams',
      'plan.from': 'nuo',
      'addon.slot': 'Papildoma vieta', 'addon.slotD': 'Kiekvienas automobilis virš limito', 'addon.vip': 'VIP / TOP skelbimas', 'addon.vipD': 'Pirmoje vietoje 7 dienas',
      'addon.top3': 'Vieta TOP-3', 'addon.top3D': 'Autoparkas pagrindiniame puslapyje, aukcionas', 'addon.lead': 'Kontaktai ir sutartys', 'addon.leadD': 'Vairuotojo kontaktas / išperkamosios sutarties šablonas',
      'addon.storage': 'Saugykla +5 GB', 'addon.storageD': 'Dokumentų archyvas', 'addon.alerts': 'Analitika PRO', 'addon.alertsD': 'Ataskaitos ir SMS įspėjimai',
      'addon.fee': 'Komisinis sandoriui', 'addon.feeD': 'Nuo sėkmingos išperkamosios ar pardavimo sutarties', 'addon.buy': 'Užsakyti',
      'paywall.title': 'Nemokamas limitas išnaudotas', 'paywall.text': 'Nemokamai galima paskelbti iki 3 automobilių. 4-asis ir kiti skelbimai — pagal planą arba už vieną vietą.',
      'paywall.single': 'Pirkti 1 vietą — 4,99 €/mėn.',
      'contacts.eyebrow': 'Susisiekite', 'contacts.title': 'Kontaktai',
      'contacts.legal1': 'MOROZA, UAB · įm. k. 000000000 · PVM LT000000000',
      'contacts.legal2': 'Asmens duomenys tvarkomi pagal BDAR (ES 2016/679) ir LR asmens duomenų teisinės apsaugos įstatymą. Priežiūros institucija — VDAI.',
      'form.name': 'Vardas', 'form.role': 'Aš esu', 'form.msg': 'Žinutė', 'form.consent': 'Sutinku, kad mano duomenys būtų tvarkomi atsakymui pateikti.', 'form.send': 'Siųsti',
      'form.sent': 'Ačiū! Atsakysime per 1 darbo dieną.', 'form.invalid': 'Užpildykite visus laukus ir pažymėkite sutikimą.',
      'footer.cookies': 'Slapukų nustatymai', 'footer.install': 'Įdiegti programėlę', 'footer.privacy': 'Privatumo politika',
      'cookies.title': 'Slapukai', 'cookies.text': 'Naudojame būtinus slapukus svetainei veikti. Analitiniai ir rinkodaros slapukai — tik su jūsų sutikimu.',
      'cookies.necessary': 'Būtini', 'cookies.analytics': 'Analitika', 'cookies.marketing': 'Rinkodara', 'cookies.settings': 'Nustatymai', 'cookies.reject': 'Tik būtini', 'cookies.accept': 'Priimti visus', 'cookies.save': 'Išsaugoti pasirinkimą', 'cookies.saved': 'Slapukų nustatymai išsaugoti',
      'as.name': 'MOROZA asistentas', 'as.online': 'Prisijungęs', 'as.listening': 'Klausausi…', 'as.placeholder': 'Paklauskite…', 'as.send': 'Siųsti',
      'as.teaser': 'Sveiki! Padėsiu išsirinkti automobilį nuomai ar išperkamajai nuomai. Galite kalbėti balsu.',
      'as.remind': 'Vis dar čia? Galiu per 30 sekundžių parinkti automobilį pagal jūsų biudžetą',
      'as.noVoice': 'Jūsų naršyklė nepalaiko balso įvesties. Rašykite tekstu arba naudokite Chrome / Safari.',
      'as.micDenied': 'Mikrofonas užblokuotas. Leiskite prieigą naršyklės nustatymuose.',
      'cab.logout': 'Atsijungti', 'cab.overview': 'Apžvalga', 'cab.myCar': 'Mano automobilis', 'cab.payments': 'Mokėjimai', 'cab.docs': 'Dokumentai', 'cab.install': 'Programėlė',
      'cab.fleetCars': 'Automobiliai linijoje', 'cab.listings': 'Skelbimai', 'cab.compliance': 'Draudimas ir TA', 'cab.billing': 'Planas ir mokėjimai', 'cab.leads': 'Užklausos',
      'cab.weekly': 'Savaitinė įmoka', 'cab.nextPay': 'Kitas mokėjimas', 'cab.mileage': 'Rida', 'cab.buyoutProgress': 'Išpirkta', 'cab.weeksLeft': 'Liko savaičių',
      'cab.plate': 'Nr.', 'cab.car': 'Automobilis', 'cab.driver': 'Vairuotojas', 'cab.status': 'Būsena', 'cab.date': 'Data', 'cab.amount': 'Suma', 'cab.paid': 'Apmokėta', 'cab.due': 'Laukiama',
      'cab.addDoc': 'Fotografuoti dokumentą', 'cab.noDocs': 'Dokumentų dar nėra. Nufotografuokite draudimą ar TA kamera.', 'cab.addListing': 'Naujas skelbimas', 'cab.publish': 'Paskelbti',
      'cab.freeSlots': 'Nemokamos vietos: {u} iš {t}', 'cab.paidSlots': 'Mokamos vietos: {n}', 'cab.published': 'Skelbimas paskelbtas', 'cab.remove': 'Pašalinti', 'cab.vip': 'Iškelti VIP',
      'cab.ok': 'Galioja', 'cab.soon': 'Baigiasi greitai', 'cab.expired': 'Pasibaigęs', 'cab.daysLeft': 'liko {d} d.', 'cab.daysAgo': 'prieš {d} d.',
      'cab.onLine': 'Linijoje', 'cab.service': 'Servise', 'cab.free': 'Laisvas', 'cab.alerts': 'Dėmesio reikalauja', 'cab.total': 'Iš viso automobilių',
      'cab.plan': 'Dabartinis planas', 'cab.upgrade': 'Keisti planą', 'cab.leadsEmpty': 'Užklausų dar nėra', 'cab.unlockLead': 'Atrakinti kontaktą — 2 €',
      'cab.notify': 'Įjungti priminimus', 'cab.notifyOn': 'Priminimai įjungti', 'cab.storage': 'Saugykla',
      'cam.title': 'Dokumento nuotrauka', 'cam.type': 'Dokumento tipas', 'cam.attach': 'Priskirti', 'cam.expires': 'Galioja iki', 'cam.shoot': 'Fotografuoti', 'cam.retake': 'Iš naujo', 'cam.file': 'Įkelti failą', 'cam.save': 'Išsaugoti',
      'cam.noCam': 'Kamera nepasiekiama — įkelkite failą arba leiskite prieigą prie kameros.', 'cam.saved': 'Dokumentas išsaugotas', 'cam.profile': 'Mano profilis',
      'doc.ta': 'Techninė apžiūra (TA)', 'doc.license': 'Vairuotojo pažymėjimas', 'doc.reg': 'Registracijos liudijimas', 'doc.act': 'Perdavimo aktas', 'doc.contract': 'Sutartis',
      'needAuth': 'Prisijunkite, kad tęstumėte'
    },

    ru: {
      'a11y.skip': 'Перейти к содержимому',
      'nav.home': 'Главная', 'nav.listings': 'Объявления', 'nav.fleets': 'Автопарки', 'nav.game': 'Игра',
      'nav.about': 'О нас', 'nav.benefits': 'Польза', 'nav.contacts': 'Контакты',
      'nav.login': 'Войти', 'nav.register': 'Регистрация', 'nav.cabinet': 'Кабинет',
      'hero.eyebrow': 'Литва · Bolt · Uber · Такси',
      'hero.title': 'Авто для работы в такси — <span class="accent">без скрытых условий</span>',
      'hero.lead': 'MOROZA соединяет водителей и автопарки: аренда, продажа и выкуп с прозрачными ценами, напоминаниями о страховке и техосмотре.',
      'cta.rent': 'Аренда', 'cta.buy': 'Покупка', 'cta.buyout': 'Выкуп',
      'auth.quickTitle': 'Быстрый вход',
      'auth.quickText': 'Регистрация открывает все автопарки, контакты и личный кабинет.',
      'auth.emailPh': 'vasha@pochta.lt', 'auth.continueEmail': 'Продолжить с Email', 'auth.or': 'или', 'auth.phone': 'Телефон',
      'auth.title': 'Вход', 'auth.magic': 'Отправим одноразовую ссылку для входа — пароль не нужен.',
      'auth.sendSms': 'Получить SMS-код', 'auth.badEmail': 'Введите корректный email', 'auth.badPhone': 'Введите номер в формате +370 6xx xxxxx',
      'auth.welcome': 'Добро пожаловать! (демо-режим)', 'auth.demoProvider': 'Демо: вход через {p} имитируется. В продакшене — OAuth через backend.',
      'pwa.howTo': 'Как установить на экран телефона?', 'pwa.title': 'Установите MOROZA на экран телефона', 'pwa.installNow': 'Установить сейчас',
      'pwa.ios1': 'Откройте moroza.lt в Safari', 'pwa.ios2': 'Нажмите «Поделиться» внизу экрана', 'pwa.ios3': 'Выберите «На экран „Домой“»', 'pwa.ios4': 'Нажмите «Добавить» — MOROZA появится среди приложений',
      'pwa.and1': 'Откройте moroza.lt в Chrome', 'pwa.and2': 'Нажмите меню ⋮ справа вверху', 'pwa.and3': 'Выберите «Установить приложение» или «Добавить на главный экран»', 'pwa.and4': 'Подтвердите — кабинет откроется как приложение',
      'pwa.desk1': 'Откройте moroza.lt в Chrome или Edge', 'pwa.desk2': 'Нажмите значок установки в адресной строке', 'pwa.desk3': 'Нажмите «Установить»',
      'pwa.why': 'Водитель видит свою машину, платежи и сроки; автопарк — все авто на линии, страховки и техосмотры.',
      'pwa.installed': 'Приложение установлено', 'pwa.offline': 'Нет сети — показана сохранённая версия', 'pwa.update': 'Доступна новая версия — обновить?',
      'listings.eyebrow': 'Свежие предложения', 'listings.title': 'Новые объявления', 'listings.count': 'Найдено: {n}', 'listings.empty': 'По фильтрам ничего не найдено',
      'filter.all': 'Все', 'filter.brand': 'Марка', 'filter.model': 'Модель', 'filter.power': 'Двигатель', 'filter.sortNew': 'Новые', 'filter.sortPrice': 'Дешевле', 'filter.sortYear': 'Год новее', 'filter.reset': 'Сбросить',
      'deal.rent': 'Аренда', 'deal.sale': 'Продажа', 'deal.buyout': 'Выкуп',
      'power.hybrid': 'Hybrid', 'power.phev': 'Plug-in Hybrid', 'power.ev': 'EV', 'power.lpg': 'LPG-ready',
      'status.available': 'Свободна', 'status.reserved': 'Бронь', 'status.busy': 'На линии',
      'unit.week': '/нед.', 'unit.month': '/мес.', 'unit.km': 'км', 'unit.weeks': 'нед.',
      'car.year': 'Год', 'car.mileage': 'Пробег', 'car.power': 'Двигатель', 'car.deal': 'Сделка', 'car.city': 'Город', 'car.fleet': 'Автопарк',
      'car.kasko': 'KASKO до', 'car.tpvca': 'TPVCA до', 'car.ta': 'ТО (TA) до', 'car.deposit': 'Залог', 'car.term': 'Срок',
      'car.contact': 'Контакты', 'car.contactLocked': 'Контакты видны зарегистрированным пользователям', 'car.apply': 'Отправить заявку', 'car.calc': 'Калькулятор выкупа',
      'car.weekly': 'Платёж в неделю', 'car.total': 'Итого', 'car.platforms': 'Подходит: Bolt, Uber, Forus', 'car.applied': 'Заявка отправлена автопарку',
      'fleets.eyebrow': 'Рейтинг', 'fleets.title': 'ТОП-3 автопарка', 'fleets.text': 'Остальные автопарки доступны только после регистрации.', 'fleets.unlock': 'Зарегистрироваться и открыть все',
      'fleets.cars': 'авто', 'fleets.rating': 'рейтинг', 'fleets.drivers': 'водителей', 'fleets.view': 'Смотреть авто', 'fleets.hidden': 'Скрытый автопарк', 'fleets.allOpen': 'Все автопарки открыты',
      'game.title': 'Taxi Rush', 'game.text': 'Уворачивайтесь от пробок и штрафов, собирайте заказы и бонусы на зарядку. Наберите 300 очков — получите промокод на первое VIP-объявление.',
      'game.order': 'Заказ +10', 'game.bolt': 'Топливо / зарядка +25', 'game.jam': 'Пробка — минус жизнь', 'game.fine': 'Штраф −30',
      'game.controls': 'Управление: ← → / A D или свайп по экрану.', 'game.records': 'Рекорды', 'game.start': 'Готовы к смене?', 'game.play': 'Начать', 'game.again': 'Ещё раз',
      'game.over': 'Смена окончена!\nОчки: {s}', 'game.promo': 'Ваш промокод:', 'game.noRecords': 'Пока нет рекордов', 'game.empty': 'Батарея села!',
      'about.eyebrow': 'О MOROZA', 'about.title': 'Прозрачный стандарт рынка авто для такси',
      'about.p1': 'MOROZA родилась в Вильнюсе из простого вопроса: почему водитель не может заранее знать реальные расходы на машину, а автопарк — у кого, где и когда истекает страховка?',
      'about.p2': 'Мы собираем объявления, договоры, документы и сроки в одном месте. Никаких скрытых платежей — понятные недельные ставки и графики выкупа.',
      'about.m1t': 'Миссия', 'about.m1': 'Чтобы каждый водитель работал на надёжной машине по понятному договору.',
      'about.m2t': 'Прозрачность', 'about.m2': 'Полная цена, залог, лимиты пробега и страховка видны до звонка.',
      'about.m3t': 'Технологии', 'about.m3': 'PWA, сканирование документов камерой, напоминания о сроках и ИИ-ассистент на трёх языках.',
      'benefits.eyebrow': 'Польза', 'benefits.title': 'Что получают водители и автопарки',
      'benefits.d1': 'Прозрачная аренда и выкуп с графиком', 'benefits.d2': 'Контроль платежей, пробега и расходов', 'benefits.d3': 'Напоминания о KASKO / TPVCA и техосмотре', 'benefits.d4': 'Документы в телефоне — снимите камерой', 'benefits.d5': 'Регистрация и поиск бесплатно',
      'benefits.f1': 'Все машины на линии и кто за рулём', 'benefits.f2': 'Цветовые индикаторы страховки и ТО по всему парку', 'benefits.f3': 'Масштаб: от 3 бесплатных до неограниченного числа', 'benefits.f4': 'Монетизация: аренда, продажа, выкуп', 'benefits.f5': 'Быстрый подбор водителей с проверенными контактами',
      'role.driver': 'Водитель', 'role.fleet': 'Автопарк',
      'pricing.title': 'Тарифы для автопарков', 'pricing.month': '/мес.', 'pricing.choose': 'Выбрать', 'pricing.current': 'Текущий тариф', 'pricing.popular': 'Популярный',
      'pricing.activated': 'Тариф «{p}» активирован (демо). В продакшене — оплата через Stripe / Paysera.',
      'plan.starter': 'Starter', 'plan.pro': 'Fleet Pro', 'plan.ent': 'Enterprise',
      'plan.s1': 'До 3 авто бесплатно', 'plan.s2': 'Базовое объявление', 'plan.s3': 'Напоминания о сроках', 'plan.s4': '500 МБ под документы',
      'plan.p1': 'До 25 авто', 'plan.p2': '2 VIP-поднятия в месяц', 'plan.p3': 'Контакты водителей без доплаты', 'plan.p4': 'Аналитика и email / push-алерты', 'plan.p5': '10 ГБ под документы',
      'plan.e1': 'Неограниченное число авто', 'plan.e2': 'API и интеграции (Bolt Fleet, бухгалтерия)', 'plan.e3': 'Персональный менеджер', 'plan.e4': 'Приоритет в аукционе ТОП-3', 'plan.e5': '100 ГБ под документы',
      'plan.from': 'от',
      'addon.slot': 'Доп. слот', 'addon.slotD': 'За каждое авто сверх лимита', 'addon.vip': 'VIP / ТОП-объявление', 'addon.vipD': 'Первое место 7 дней',
      'addon.top3': 'Место в ТОП-3', 'addon.top3D': 'Автопарк на главной, аукцион', 'addon.lead': 'Контакты и договоры', 'addon.leadD': 'Контакт водителя / шаблон договора выкупа',
      'addon.storage': 'Хранилище +5 ГБ', 'addon.storageD': 'Архив документов', 'addon.alerts': 'Аналитика PRO', 'addon.alertsD': 'Отчёты и SMS-алерты',
      'addon.fee': 'Комиссия со сделки', 'addon.feeD': 'С успешного договора выкупа или продажи', 'addon.buy': 'Заказать',
      'paywall.title': 'Бесплатный лимит исчерпан', 'paywall.text': 'Бесплатно можно разместить до 3 автомобилей. С 4-го авто — по тарифу или за отдельный слот.',
      'paywall.single': 'Купить 1 слот — 4,99 €/мес.',
      'contacts.eyebrow': 'Свяжитесь с нами', 'contacts.title': 'Контакты',
      'contacts.legal1': 'MOROZA, UAB · код предприятия 000000000 · НДС LT000000000',
      'contacts.legal2': 'Персональные данные обрабатываются по GDPR (ЕС 2016/679) и закону ЛР о защите персональных данных. Надзорный орган — VDAI.',
      'form.name': 'Имя', 'form.role': 'Я', 'form.msg': 'Сообщение', 'form.consent': 'Согласен на обработку данных для ответа на обращение.', 'form.send': 'Отправить',
      'form.sent': 'Спасибо! Ответим в течение 1 рабочего дня.', 'form.invalid': 'Заполните все поля и отметьте согласие.',
      'footer.cookies': 'Настройки cookies', 'footer.install': 'Установить приложение', 'footer.privacy': 'Политика конфиденциальности',
      'cookies.title': 'Cookies', 'cookies.text': 'Мы используем необходимые cookies для работы сайта. Аналитика и маркетинг — только с вашего согласия.',
      'cookies.necessary': 'Необходимые', 'cookies.analytics': 'Аналитика', 'cookies.marketing': 'Маркетинг', 'cookies.settings': 'Настройки', 'cookies.reject': 'Только необходимые', 'cookies.accept': 'Принять все', 'cookies.save': 'Сохранить выбор', 'cookies.saved': 'Настройки cookies сохранены',
      'as.name': 'Ассистент MOROZA', 'as.online': 'В сети', 'as.listening': 'Слушаю…', 'as.placeholder': 'Спросите…', 'as.send': 'Отправить',
      'as.teaser': 'Привет! Помогу подобрать авто в аренду или выкуп. Можно говорить голосом.',
      'as.remind': 'Вы ещё здесь? Могу за 30 секунд подобрать машину под ваш бюджет',
      'as.noVoice': 'Ваш браузер не поддерживает голосовой ввод. Пишите текстом или используйте Chrome / Safari.',
      'as.micDenied': 'Микрофон заблокирован. Разрешите доступ в настройках браузера.',
      'cab.logout': 'Выйти', 'cab.overview': 'Обзор', 'cab.myCar': 'Моя машина', 'cab.payments': 'Платежи', 'cab.docs': 'Документы', 'cab.install': 'Приложение',
      'cab.fleetCars': 'Авто на линии', 'cab.listings': 'Объявления', 'cab.compliance': 'Страховка и ТО', 'cab.billing': 'Тариф и оплата', 'cab.leads': 'Заявки',
      'cab.weekly': 'Платёж в неделю', 'cab.nextPay': 'Следующий платёж', 'cab.mileage': 'Пробег', 'cab.buyoutProgress': 'Выкуплено', 'cab.weeksLeft': 'Осталось недель',
      'cab.plate': 'Номер', 'cab.car': 'Авто', 'cab.driver': 'Водитель', 'cab.status': 'Статус', 'cab.date': 'Дата', 'cab.amount': 'Сумма', 'cab.paid': 'Оплачено', 'cab.due': 'Ожидается',
      'cab.addDoc': 'Снять документ', 'cab.noDocs': 'Документов пока нет. Снимите страховку или техосмотр камерой.', 'cab.addListing': 'Новое объявление', 'cab.publish': 'Опубликовать',
      'cab.freeSlots': 'Бесплатные слоты: {u} из {t}', 'cab.paidSlots': 'Платные слоты: {n}', 'cab.published': 'Объявление опубликовано', 'cab.remove': 'Удалить', 'cab.vip': 'Поднять в VIP',
      'cab.ok': 'Действует', 'cab.soon': 'Скоро истекает', 'cab.expired': 'Просрочено', 'cab.daysLeft': 'осталось {d} дн.', 'cab.daysAgo': '{d} дн. назад',
      'cab.onLine': 'На линии', 'cab.service': 'В сервисе', 'cab.free': 'Свободна', 'cab.alerts': 'Требуют внимания', 'cab.total': 'Всего авто',
      'cab.plan': 'Текущий тариф', 'cab.upgrade': 'Сменить тариф', 'cab.leadsEmpty': 'Заявок пока нет', 'cab.unlockLead': 'Открыть контакт — 2 €',
      'cab.notify': 'Включить напоминания', 'cab.notifyOn': 'Напоминания включены', 'cab.storage': 'Хранилище',
      'cam.title': 'Фото документа', 'cam.type': 'Тип документа', 'cam.attach': 'Прикрепить к', 'cam.expires': 'Действует до', 'cam.shoot': 'Сфотографировать', 'cam.retake': 'Переснять', 'cam.file': 'Загрузить файл', 'cam.save': 'Сохранить',
      'cam.noCam': 'Камера недоступна — загрузите файл или разрешите доступ к камере.', 'cam.saved': 'Документ сохранён', 'cam.profile': 'Мой профиль',
      'doc.ta': 'Техосмотр (TA)', 'doc.license': 'Водительские права', 'doc.reg': 'Техпаспорт', 'doc.act': 'Акт приёма-передачи', 'doc.contract': 'Договор',
      'needAuth': 'Войдите, чтобы продолжить'
    },

    en: {
      'a11y.skip': 'Skip to content',
      'nav.home': 'Home', 'nav.listings': 'Listings', 'nav.fleets': 'Fleets', 'nav.game': 'Game',
      'nav.about': 'About', 'nav.benefits': 'Benefits', 'nav.contacts': 'Contacts',
      'nav.login': 'Log in', 'nav.register': 'Sign up', 'nav.cabinet': 'Dashboard',
      'hero.eyebrow': 'Lithuania · Bolt · Uber · Taxi',
      'hero.title': 'A car for taxi work — <span class="accent">no hidden terms</span>',
      'hero.lead': 'MOROZA connects drivers and fleets: rent, buy or rent-to-own with transparent prices plus insurance and inspection reminders.',
      'cta.rent': 'Rent', 'cta.buy': 'Buy', 'cta.buyout': 'Rent-to-own',
      'auth.quickTitle': 'Quick sign-in',
      'auth.quickText': 'Signing up unlocks all fleets, contacts and your personal dashboard.',
      'auth.emailPh': 'you@mail.lt', 'auth.continueEmail': 'Continue with email', 'auth.or': 'or', 'auth.phone': 'Phone',
      'auth.title': 'Sign in', 'auth.magic': 'We will send a one-time sign-in link — no password needed.',
      'auth.sendSms': 'Get SMS code', 'auth.badEmail': 'Enter a valid email address', 'auth.badPhone': 'Enter a number like +370 6xx xxxxx',
      'auth.welcome': 'Welcome! (demo mode)', 'auth.demoProvider': 'Demo: {p} sign-in is simulated. In production — OAuth via backend.',
      'pwa.howTo': 'How to add to your phone home screen?', 'pwa.title': 'Add MOROZA to your home screen', 'pwa.installNow': 'Install now',
      'pwa.ios1': 'Open moroza.lt in Safari', 'pwa.ios2': 'Tap “Share” at the bottom', 'pwa.ios3': 'Choose “Add to Home Screen”', 'pwa.ios4': 'Tap “Add” — MOROZA appears with your apps',
      'pwa.and1': 'Open moroza.lt in Chrome', 'pwa.and2': 'Tap the ⋮ menu top right', 'pwa.and3': 'Choose “Install app” or “Add to Home screen”', 'pwa.and4': 'Confirm — your dashboard opens like an app',
      'pwa.desk1': 'Open moroza.lt in Chrome or Edge', 'pwa.desk2': 'Click the install icon in the address bar', 'pwa.desk3': 'Click “Install”',
      'pwa.why': 'Drivers track their car, payments and deadlines; fleets track every car on the line, insurance and inspections.',
      'pwa.installed': 'App installed', 'pwa.offline': 'Offline — showing saved version', 'pwa.update': 'New version available — reload?',
      'listings.eyebrow': 'Fresh offers', 'listings.title': 'New listings', 'listings.count': 'Found: {n}', 'listings.empty': 'No cars match the filters',
      'filter.all': 'All', 'filter.brand': 'Brand', 'filter.model': 'Model', 'filter.power': 'Powertrain', 'filter.sortNew': 'Newest', 'filter.sortPrice': 'Cheapest', 'filter.sortYear': 'Newer year', 'filter.reset': 'Reset',
      'deal.rent': 'Rent', 'deal.sale': 'Sale', 'deal.buyout': 'Rent-to-own',
      'power.hybrid': 'Hybrid', 'power.phev': 'Plug-in Hybrid', 'power.ev': 'EV', 'power.lpg': 'LPG-ready',
      'status.available': 'Available', 'status.reserved': 'Reserved', 'status.busy': 'On the line',
      'unit.week': '/wk', 'unit.month': '/mo', 'unit.km': 'km', 'unit.weeks': 'wks',
      'car.year': 'Year', 'car.mileage': 'Mileage', 'car.power': 'Powertrain', 'car.deal': 'Deal', 'car.city': 'City', 'car.fleet': 'Fleet',
      'car.kasko': 'KASKO until', 'car.tpvca': 'TPVCA until', 'car.ta': 'Inspection until', 'car.deposit': 'Deposit', 'car.term': 'Term',
      'car.contact': 'Contacts', 'car.contactLocked': 'Contacts are visible to registered users', 'car.apply': 'Send request', 'car.calc': 'Rent-to-own calculator',
      'car.weekly': 'Weekly payment', 'car.total': 'Total', 'car.platforms': 'Fits: Bolt, Uber, Forus', 'car.applied': 'Request sent to the fleet',
      'fleets.eyebrow': 'Ranking', 'fleets.title': 'TOP-3 fleets', 'fleets.text': 'Other fleets are visible to registered users only.', 'fleets.unlock': 'Sign up and unlock all',
      'fleets.cars': 'cars', 'fleets.rating': 'rating', 'fleets.drivers': 'drivers', 'fleets.view': 'View cars', 'fleets.hidden': 'Hidden fleet', 'fleets.allOpen': 'All fleets unlocked',
      'game.title': 'Taxi Rush', 'game.text': 'Dodge traffic jams and fines, collect orders and charging bonuses. Score 300 to get a promo code for your first VIP listing.',
      'game.order': 'Order +10', 'game.bolt': 'Fuel / charge +25', 'game.jam': 'Traffic jam — lose a life', 'game.fine': 'Fine −30',
      'game.controls': 'Controls: ← → / A D or swipe.', 'game.records': 'High scores', 'game.start': 'Ready for your shift?', 'game.play': 'Start', 'game.again': 'Play again',
      'game.over': 'Shift over!\nScore: {s}', 'game.promo': 'Your promo code:', 'game.noRecords': 'No records yet', 'game.empty': 'Battery is empty!',
      'about.eyebrow': 'About MOROZA', 'about.title': 'A transparent standard for the taxi car market',
      'about.p1': 'MOROZA was born in Vilnius from a simple question: why can’t drivers know the real cost of a car up front, and why can’t fleets see whose insurance expires where and when?',
      'about.p2': 'We bring listings, contracts, documents and deadlines into one place. No hidden fees — clear weekly rates and rent-to-own schedules.',
      'about.m1t': 'Mission', 'about.m1': 'Every driver works with a reliable car and a clear contract.',
      'about.m2t': 'Transparency', 'about.m2': 'Full price, deposit, mileage limits and insurance are visible before you call.',
      'about.m3t': 'Technology', 'about.m3': 'PWA, camera document scanning, deadline reminders and an AI assistant in three languages.',
      'benefits.eyebrow': 'Benefits', 'benefits.title': 'What drivers and fleets get',
      'benefits.d1': 'Transparent rent and rent-to-own with a schedule', 'benefits.d2': 'Control over payments, mileage and costs', 'benefits.d3': 'KASKO / TPVCA and inspection reminders', 'benefits.d4': 'Documents on your phone — snap them with the camera', 'benefits.d5': 'Free sign-up and search',
      'benefits.f1': 'Every car on the line and who is driving', 'benefits.f2': 'Colour-coded insurance and inspection status fleet-wide', 'benefits.f3': 'Scale from 3 free cars to unlimited', 'benefits.f4': 'Monetise: rent, sale, rent-to-own', 'benefits.f5': 'Fast driver matching with verified contacts',
      'role.driver': 'Driver', 'role.fleet': 'Fleet',
      'pricing.title': 'Plans for fleets', 'pricing.month': '/mo', 'pricing.choose': 'Choose', 'pricing.current': 'Current plan', 'pricing.popular': 'Most popular',
      'pricing.activated': 'Plan “{p}” activated (demo). In production — payment via Stripe / Paysera.',
      'plan.starter': 'Starter', 'plan.pro': 'Fleet Pro', 'plan.ent': 'Enterprise',
      'plan.s1': 'Up to 3 cars free', 'plan.s2': 'Basic listing', 'plan.s3': 'Deadline reminders', 'plan.s4': '500 MB for documents',
      'plan.p1': 'Up to 25 cars', 'plan.p2': '2 VIP boosts per month', 'plan.p3': 'Driver contacts included', 'plan.p4': 'Analytics and email / push alerts', 'plan.p5': '10 GB for documents',
      'plan.e1': 'Unlimited cars', 'plan.e2': 'API and integrations (Bolt Fleet, accounting)', 'plan.e3': 'Dedicated manager', 'plan.e4': 'Priority in the TOP-3 auction', 'plan.e5': '100 GB for documents',
      'plan.from': 'from',
      'addon.slot': 'Extra slot', 'addon.slotD': 'Per car above the limit', 'addon.vip': 'VIP / TOP listing', 'addon.vipD': 'First place for 7 days',
      'addon.top3': 'TOP-3 placement', 'addon.top3D': 'Fleet on the home page, auction', 'addon.lead': 'Contacts & contracts', 'addon.leadD': 'Driver contact / rent-to-own contract template',
      'addon.storage': 'Storage +5 GB', 'addon.storageD': 'Document archive', 'addon.alerts': 'Analytics PRO', 'addon.alertsD': 'Reports and SMS alerts',
      'addon.fee': 'Deal commission', 'addon.feeD': 'On a successful rent-to-own or sale contract', 'addon.buy': 'Order',
      'paywall.title': 'Free limit reached', 'paywall.text': 'You can list up to 3 cars for free. From the 4th car — choose a plan or buy a single slot.',
      'paywall.single': 'Buy 1 slot — €4.99/mo',
      'contacts.eyebrow': 'Get in touch', 'contacts.title': 'Contacts',
      'contacts.legal1': 'MOROZA, UAB · company code 000000000 · VAT LT000000000',
      'contacts.legal2': 'Personal data is processed under the GDPR (EU 2016/679) and the Lithuanian Law on Legal Protection of Personal Data. Supervisory authority — VDAI.',
      'form.name': 'Name', 'form.role': 'I am', 'form.msg': 'Message', 'form.consent': 'I agree to my data being processed to answer my request.', 'form.send': 'Send',
      'form.sent': 'Thank you! We will reply within 1 business day.', 'form.invalid': 'Fill in all fields and tick the consent box.',
      'footer.cookies': 'Cookie settings', 'footer.install': 'Install app', 'footer.privacy': 'Privacy policy',
      'cookies.title': 'Cookies', 'cookies.text': 'We use necessary cookies to run the site. Analytics and marketing cookies only with your consent.',
      'cookies.necessary': 'Necessary', 'cookies.analytics': 'Analytics', 'cookies.marketing': 'Marketing', 'cookies.settings': 'Settings', 'cookies.reject': 'Necessary only', 'cookies.accept': 'Accept all', 'cookies.save': 'Save choice', 'cookies.saved': 'Cookie settings saved',
      'as.name': 'MOROZA assistant', 'as.online': 'Online', 'as.listening': 'Listening…', 'as.placeholder': 'Ask anything…', 'as.send': 'Send',
      'as.teaser': 'Hi! I can help you pick a car to rent or rent-to-own. You can use your voice.',
      'as.remind': 'Still there? I can match a car to your budget in 30 seconds',
      'as.noVoice': 'Your browser does not support voice input. Type instead or use Chrome / Safari.',
      'as.micDenied': 'Microphone is blocked. Allow access in your browser settings.',
      'cab.logout': 'Log out', 'cab.overview': 'Overview', 'cab.myCar': 'My car', 'cab.payments': 'Payments', 'cab.docs': 'Documents', 'cab.install': 'App',
      'cab.fleetCars': 'Cars on the line', 'cab.listings': 'Listings', 'cab.compliance': 'Insurance & inspection', 'cab.billing': 'Plan & billing', 'cab.leads': 'Requests',
      'cab.weekly': 'Weekly payment', 'cab.nextPay': 'Next payment', 'cab.mileage': 'Mileage', 'cab.buyoutProgress': 'Paid off', 'cab.weeksLeft': 'Weeks left',
      'cab.plate': 'Plate', 'cab.car': 'Car', 'cab.driver': 'Driver', 'cab.status': 'Status', 'cab.date': 'Date', 'cab.amount': 'Amount', 'cab.paid': 'Paid', 'cab.due': 'Due',
      'cab.addDoc': 'Snap a document', 'cab.noDocs': 'No documents yet. Snap your insurance or inspection with the camera.', 'cab.addListing': 'New listing', 'cab.publish': 'Publish',
      'cab.freeSlots': 'Free slots: {u} of {t}', 'cab.paidSlots': 'Paid slots: {n}', 'cab.published': 'Listing published', 'cab.remove': 'Remove', 'cab.vip': 'Boost to VIP',
      'cab.ok': 'Valid', 'cab.soon': 'Expires soon', 'cab.expired': 'Expired', 'cab.daysLeft': '{d} days left', 'cab.daysAgo': '{d} days ago',
      'cab.onLine': 'On the line', 'cab.service': 'In service', 'cab.free': 'Free', 'cab.alerts': 'Need attention', 'cab.total': 'Total cars',
      'cab.plan': 'Current plan', 'cab.upgrade': 'Change plan', 'cab.leadsEmpty': 'No requests yet', 'cab.unlockLead': 'Unlock contact — €2',
      'cab.notify': 'Enable reminders', 'cab.notifyOn': 'Reminders enabled', 'cab.storage': 'Storage',
      'cam.title': 'Document photo', 'cam.type': 'Document type', 'cam.attach': 'Attach to', 'cam.expires': 'Valid until', 'cam.shoot': 'Take photo', 'cam.retake': 'Retake', 'cam.file': 'Upload file', 'cam.save': 'Save',
      'cam.noCam': 'Camera unavailable — upload a file or allow camera access.', 'cam.saved': 'Document saved', 'cam.profile': 'My profile',
      'doc.ta': 'Inspection (TA)', 'doc.license': 'Driving licence', 'doc.reg': 'Registration certificate', 'doc.act': 'Handover act', 'doc.contract': 'Contract',
      'needAuth': 'Sign in to continue'
    }
  };

  const META = {
    lt: {
      title: 'MOROZA — automobilių nuoma, pardavimas ir išperkamoji nuoma taksi darbui Lietuvoje',
      description: 'MOROZA — skaidri platforma taksi vairuotojams ir autoparkams Lietuvoje: Toyota, Lexus, Tesla, Chrysler nuoma, pardavimas ir išperkamoji nuoma darbui su Bolt ir Uber.',
      keywords: 'taksi automobilio nuoma Vilnius, išperkamoji nuoma, Bolt automobilis, Uber automobilis, Toyota Prius nuoma, Tesla nuoma taksi, autoparkas',
      locale: 'lt_LT'
    },
    ru: {
      title: 'MOROZA — аренда, продажа и выкуп авто для работы в такси в Литве',
      description: 'MOROZA — прозрачная платформа для водителей такси и автопарков Литвы: аренда, продажа и выкуп Toyota, Lexus, Tesla, Chrysler для работы в Bolt и Uber.',
      keywords: 'аренда авто для такси Вильнюс, выкуп авто Литва, авто под Bolt, авто под Uber, аренда Toyota Prius, аренда Tesla такси, автопарк',
      locale: 'ru_RU'
    },
    en: {
      title: 'MOROZA — car rental, sale and rent-to-own for taxi work in Lithuania',
      description: 'MOROZA is a transparent platform for taxi drivers and fleets in Lithuania: rent, buy or rent-to-own Toyota, Lexus, Tesla and Chrysler cars for Bolt and Uber.',
      keywords: 'taxi car rental Vilnius, rent to own car Lithuania, Bolt car rental, Uber car rental, Toyota Prius rental, Tesla taxi rental, fleet',
      locale: 'en_GB'
    }
  };

  const SUPPORTED = ['lt', 'ru', 'en'];
  const qsLang = new URLSearchParams(location.search).get('lang');
  let stored = null;
  try { stored = localStorage.getItem('moroza.lang'); } catch (e) { /* private mode */ }
  let lang = SUPPORTED.includes(qsLang) ? qsLang : SUPPORTED.includes(stored) ? stored : 'lt';

  function t(key, vars) {
    let s = (DICT[lang] && DICT[lang][key]) ?? DICT.lt[key] ?? key;
    if (vars) for (const k in vars) s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
    return s;
  }

  function setMeta(sel, attr, val) { const el = document.querySelector(sel); if (el) el.setAttribute(attr, val); }

  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); }); // только доверенные строки словаря
    root.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    root.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    if (root === document) {
      const m = META[lang];
      const page = new URLSearchParams(location.search).get('p');
      const pm = page && DICT[lang]['meta.' + page + '.title'] ? { title: t('meta.' + page + '.title'), description: t('meta.' + page + '.desc') } : m;
      const urlFor = l => { const q = new URLSearchParams(); if (page) q.set('p', page); if (l !== 'lt') q.set('lang', l); const s = q.toString(); return 'https://moroza.lt/' + (s ? '?' + s : ''); };
      document.documentElement.lang = lang;
      document.title = pm.title;
      setMeta('meta[name="description"]', 'content', pm.description);
      setMeta('meta[name="keywords"]', 'content', m.keywords);
      setMeta('meta[property="og:title"]', 'content', pm.title);
      setMeta('meta[property="og:description"]', 'content', pm.description);
      setMeta('meta[property="og:locale"]', 'content', m.locale);
      setMeta('meta[name="twitter:title"]', 'content', pm.title);
      setMeta('meta[name="twitter:description"]', 'content', pm.description);
      setMeta('link[rel="canonical"]', 'href', urlFor(lang));
      setMeta('meta[property="og:url"]', 'content', urlFor(lang));
      SUPPORTED.forEach(l => setMeta(`link[rel="alternate"][hreflang="${l}"]`, 'href', urlFor(l)));
      setMeta('link[rel="alternate"][hreflang="x-default"]', 'href', urlFor('lt'));
      document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    }
  }

  function setLang(next) {
    if (!SUPPORTED.includes(next) || next === lang) return;
    lang = next;
    try { localStorage.setItem('moroza.lang', lang); } catch (e) {}
    const url = new URL(location.href);
    if (lang === 'lt') url.searchParams.delete('lang'); else url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
    apply();
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
  }

  window.I18N = { t, apply, setLang, get lang() { return lang; }, SUPPORTED, DICT };
})();
