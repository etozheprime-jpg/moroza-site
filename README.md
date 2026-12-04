# MOROZA — PWA для аренды, продажи и выкупа авто под такси (Литва)

Платформа для водителей и автопарков: каталог Toyota / Lexus / Chrysler / Tesla, ТОП-3 автопарков, мини-игра, ИИ-ассистент с голосом (LT/RU/EN), личные кабинеты «Водитель» и «Автопарк», сканер документов камерой, монетизация с лимитом 3 бесплатных авто, cookies-баннер, HTTPS/HSTS, SEO.

## 1. Архитектура

```
moroza/
├── index.html              # одностраничное приложение: 8 секций + кабинет + модалки, SEO-мета, JSON-LD
├── privacy.html, offline.html
├── manifest.webmanifest    # PWA: иконки, maskable, shortcuts, скриншоты, start_url → #cabinet
├── sw.js                   # service worker: precache, network-first HTML, SWR для ассетов, push
├── robots.txt, sitemap.xml # hreflang LT/RU/EN
├── css/styles.css          # дизайн-система (токены цветов, компоненты, адаптив)
├── js/
│   ├── i18n.js             # словари LT/RU/EN, смена языка, meta/canonical/og:locale на лету
│   ├── data.js             # мок-данные: каталог, объявления, автопарки, тарифы, кабинеты
│   ├── api.js              # слой данных: mock (localStorage + IndexedDB) ⇄ REST (MOROZA_CONFIG.apiBase)
│   ├── app.js              # навигация, индикатор секций, фильтры, карточки, автопарки, тарифы, auth, cookies, PWA, JSON-LD Offer
│   ├── game.js             # Taxi Rush (canvas, 3 полосы, рекорды, промокод)
│   ├── assistant.js        # ИИ-виджет: автопоказ, напоминание через 5 мин бездействия, SpeechRecognition + speechSynthesis
│   └── cabinet.js          # кабинеты водителя/автопарка, статусы KASKO/TPVCA/TA, объявления + paywall, камера
├── icons/                  # favicon.svg, 192/512, maskable, apple-touch, og-image, скриншоты
├── deploy/                 # nginx.conf, ssl-setup.sh (Let's Encrypt), .htaccess, _headers, vercel.json
├── scripts/generate-sitemap.mjs
└── docs/API.md             # контракт REST API для backend
```

**Порядок секций на странице** (как в ТЗ): Hero → Новые объявления → ТОП-3 автопарка → Мини-игра → (5. ИИ-ассистент — плавающий виджет справа снизу) → О нас → Польза для водителей и автопарков (+ тарифы) → Контакты.

Каждая секция занимает экран (`min-height: 100svh`, мягкий scroll-snap на десктопе). Справа по центру — вертикальный индикатор: кликабельные точки с подписями, активная секция подсвечивается через `IntersectionObserver`.

## 2. Стек и ключевые решения

| Решение | Почему |
|---|---|
| Vanilla HTML/CSS/JS, без сборки | Мгновенная загрузка на слабом мобильном интернете, деплой на любой хостинг, нет зависимостей. Код разбит на модули по зонам ответственности — легко перенести в Next.js / Vite, когда понадобится SSR |
| Слой `API` с mock-режимом | Весь UI работает уже сейчас. Подключение backend — одна строка `window.MOROZA_CONFIG = { apiBase: 'https://api.moroza.lt' }` |
| IndexedDB для фото документов | localStorage мал (~5 МБ); фото сжимаются до 1600 px JPEG 82 % |
| Вход без паролей | Magic-link на email, OAuth Google / Sign in with Apple, SMS-OTP. Меньше утечек, проще для водителя |
| `textContent` для любых пользовательских данных | Защита от XSS; `innerHTML` — только для доверенных шаблонов |
| Honeypot-поля в формах | Отсекают ботов без капчи |
| CSP `script-src 'self'` | Нет inline-скриптов (JSON-LD — data-блок и CSP не нарушает) |

**Рекомендуемый backend:** Node.js (NestJS) или Python (FastAPI) + PostgreSQL + S3/Cloudflare R2 для документов + Redis для очереди напоминаний. Оплата — Stripe (карты, Apple/Google Pay) и Paysera / Montonio (банковские ссылки Литвы). Push — Web Push с VAPID.

## 3. Модель монетизации

| Источник | Цена (стартовая гипотеза) | Где в коде |
|---|---|---|
| **Starter** | 0 € — до **3 авто бесплатно** | `PLANS` в `data.js`, счётчик в `API.listings.slots()` |
| **Fleet Pro** | 39 €/мес — до 25 авто, 2 VIP/мес, контакты включены, аналитика, 10 ГБ | экран тарифов |
| **Enterprise** | от 149 €/мес — без лимита, API, менеджер, приоритет в ТОП-3 | экран тарифов |
| Доп. слот сверх лимита | 4,99 €/мес за авто | paywall при 4-м объявлении |
| VIP / ТОП-объявление | 9,99 € / 7 дней | кнопка «Поднять в VIP» в кабинете |
| Место в **ТОП-3 автопарков** | от 99 €/мес (аукцион) | addons |
| Контакт водителя (лид) | 2 € за контакт на Starter | раздел «Заявки» |
| Шаблон договора выкупа / аренды | 15 € | addons |
| Комиссия со сделки | 1,5 % от успешного выкупа/продажи | addons |
| Хранилище документов | +5 ГБ — 2,99 €/мес | addons |
| Аналитика PRO + SMS-алерты | 14 €/мес | addons |

**Логика лимита:** при публикации `API.listings.create()` проверяет `used < planSlots + extraSlots`. На 4-м авто у Starter выбрасывается ошибка `LIMIT` → открывается модалка «Бесплатный лимит исчерпан» с выбором тарифа или покупкой одного слота. Водителям всё бесплатно — платит сторона предложения (автопарки), это снижает барьер входа и наполняет базу.

## 4. Запуск

```bash
cd moroza
python3 -m http.server 8080      # или: npx serve .
# откройте http://localhost:8080  (service worker и камера работают на localhost и по HTTPS)
```

Демо-режим: вход по любому email; роль «Автопарк» выбирается при регистрации или переключателем в кабинете. Данные хранятся в браузере.

## 5. Деплой с SSL

**VPS (Ubuntu/Debian):**
```bash
sudo DOMAIN=moroza.lt EMAIL=admin@moroza.lt bash deploy/ssl-setup.sh
```
Скрипт ставит nginx + certbot, выпускает сертификат Let's Encrypt, включает автопродление, HSTS (2 года, preload), CSP, Permissions-Policy (`camera=(self), microphone=(self)` — нужно для сканера и голоса), rate-limit для `/api/`.

**Netlify / Cloudflare Pages:** скопируйте `deploy/_headers` в корень. **Vercel:** `deploy/vercel.json` → `vercel.json`. **Apache:** `deploy/.htaccess`. На всех трёх SSL выдаётся автоматически.

После деплоя проверьте: SSL Labs (A+), hstspreload.org, Lighthouse (PWA / SEO / Best Practices).

## 6. SEO

- Мета `title` / `description` / `keywords` для LT/RU/EN переключаются в `i18n.js` (`META`), вместе с `canonical`, `og:url`, `og:locale`.
- `hreflang` lt / ru / en / x-default в `<head>` и в `sitemap.xml`.
- JSON-LD: `Organization`, `AutoDealer`, `FAQPage` (статично) + `ItemList` из `Product` / `Offer` (генерируется по видимым объявлениям, для аренды — `UnitPriceSpecification` с `unitCode: WEE`).
- Семантика: `header`, `nav`, `main`, `section`, `article`, `aside`, `address`, `footer`.
- `node scripts/generate-sitemap.mjs https://moroza.lt` — перегенерировать sitemap.
- Для максимального SEO на продакшене рекомендуются отдельные URL `/lt/`, `/ru/`, `/en/` и страницы авто `/auto/:id` с серверным рендерингом (Next.js / Astro) — структура и словари уже готовы к переносу.

## 7. ИИ-ассистент

- Появляется приветственной карточкой при каждом запуске сайта, напоминает о себе после 5 минут бездействия (`IDLE_MS`).
- Голос: `SpeechRecognition` (`lt-LT`, `ru-RU`, `en-US`). Если браузер не поддерживает — сообщение и обычный ввод текстом. Ответы на голосовые вопросы озвучиваются через `speechSynthesis`.
- Без backend работает локальный intent-движок: подбор по бюджету/типу сделки/двигателю/марке, сравнение аренды и выкупа, тарифы, документы, установка PWA, контакты.
- С backend: `POST /assistant/chat` (LLM с системным промптом и каталогом как инструментом), при ошибке — откат на локальный движок.

## 8. Что доделать перед запуском

1. Backend по `docs/API.md`: авторизация (magic-link, Google, Apple, SMS-OTP), объявления, документы (S3 + presigned URL), биллинг (Stripe/Paysera webhooks), Web Push.
2. Реальные реквизиты UAB, юридическая проверка `privacy.html` и договоров (GDPR, VDAI).
3. Модерация объявлений и проверка автопарков (код предприятия из Registrų centras).
4. Аналитика (Plausible/Matomo) — подключается в `applyConsent()` только после согласия.
