# MOROZA — что нужно до публичного запуска

## Подключения (каждое включается переменной окружения, без неё функция честно показывает «не подключено»)
| Что | Переменные | Где взять |
|---|---|---|
| Хостинг | — | Vercel → импорт репозитория, ветка `moroza-v6`, регион fra1 |
| Supabase | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | уже созданы (проект `moroza`) |
| Фоновые задачи | `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET` | Supabase → Settings → API; любая длинная случайная строка |
| Письма | `RESEND_API_KEY`, `EMAIL_FROM` | resend.com + подтверждённый домен |
| Оплата | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe (Connect), webhook → `/api/webhooks/payments` |
| Auth URL | — | Supabase → Auth → URL Configuration: Site URL и `https://<домен>/auth/callback` |

## Требует юриста или лицензированного партнёра
- Приём денег за третьих лиц: только через платёжного провайдера с моделью маркетплейса (иначе нужна лицензия платёжного учреждения, PSD2).
- Аренда с выкупом для физлиц может быть потребительским кредитом: проверить, нужна ли автопаркам запись в список кредиторов Lietuvos bankas.
- Залоги: хранить только у провайдера или у автопарка.
- KYC/AML до приёма денег (iDenfy / Veriff / Sumsub).
- Квалифицированная эл. подпись (Dokobit) — сейчас подтверждение условий записывается как простая эл. подпись.
- Условия использования и политика конфиденциальности — сейчас черновики.
- Реквизиты компании, DPA с подрядчиками, реестр обработки данных (GDPR).

## Перед запуском
1. `NEXT_PUBLIC_DEMO_MODE=false`, затем в SQL: `select private.purge_demo();`
2. Supabase: включить Leaked Password Protection, PITR-бэкапы (платный план), проверить Security Advisor.
3. Назначить первого super_admin: `insert into public.admin_users values ('<user-id>', 'super_admin');`
4. Заменить иллюстративные фото на реальные фото автомобилей.
