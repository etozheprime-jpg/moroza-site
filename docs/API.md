# MOROZA REST API — контракт для backend

Базовый URL: `https://api.moroza.lt` (или `/api/` за nginx). Сессия — HttpOnly, Secure, SameSite=Lax cookie. Все ответы JSON. Ошибки: `{ "error": "CODE", "message": "..." }`.

## Auth
| Метод | Путь | Тело / описание |
|---|---|---|
| POST | `/auth/magic-link` | `{ email, role }` → письмо со ссылкой (токен 15 мин, одноразовый) |
| GET | `/auth/callback?token=` | ставит cookie, редирект на `/#cabinet` |
| GET | `/auth/google`, `/auth/apple` | OAuth 2.0 / Sign in with Apple |
| POST | `/auth/sms` | `{ phone }` → OTP (6 цифр, 5 мин, лимит 3/час) |
| POST | `/auth/sms/verify` | `{ phone, code }` |
| POST | `/auth/logout` | 204 |
| GET | `/me` | `{ id, email, phone, role, plan, fleetId }` |

## Listings
| GET | `/listings?deal=&brand=&model=&power=&sort=&page=` | публичный список |
| GET | `/listings/:id` | детали; `contact` только для авторизованных |
| POST | `/listings` | создать (роль fleet). **402 `LIMIT`** если `used >= plan.slots + extraSlots` |
| PATCH/DELETE | `/listings/:id` | владелец |
| POST | `/listings/:id/boost` | VIP 7 дней → создаёт платёж |

## Fleets
| GET | `/fleets/top` | ТОП-3 (публично) |
| GET | `/fleets` | все (только авторизованные) |
| GET | `/fleet/cars` | машины парка, водители, статусы, даты KASKO/TPVCA/TA |

## Documents
| POST | `/documents/upload-url` | `{ type, target, contentType }` → presigned PUT URL (S3/R2), max 10 MB |
| POST | `/documents` | `{ key, type, target, expires }` — после загрузки; OCR даты в фоне |
| GET | `/documents` | список с подписанными GET-ссылками (TTL 5 мин) |
| DELETE | `/documents/:id` |

## Billing
| POST | `/billing/checkout` | `{ plan }` → `{ url }` Stripe Checkout / Paysera |
| POST | `/billing/addon` | `{ id: slot|vip|top3|lead|contract|storage|alerts }` |
| POST | `/billing/webhook/stripe`, `/billing/webhook/paysera` | подпись проверяется |

## Leads / Contact / Assistant / Push
| POST | `/leads` | `{ carId }` — заявка водителя автопарку |
| POST | `/leads/:id/unlock` | открыть контакт (2 € или включено в Pro) |
| POST | `/contact` | `{ name, email, role, message, lang }` + rate-limit |
| POST | `/assistant/chat` | `{ messages, lang }` → `{ text, cars?: Listing[] }` |
| POST | `/push/subscribe` | `PushSubscription` JSON; cron шлёт напоминания за 30 / 7 / 1 день до KASKO / TPVCA / TA |

## Модель данных (минимум)
`users(id, email, phone, role, created_at)` · `fleets(id, owner_id, name, company_code, city, rating, plan, extra_slots, top_until)` ·
`listings(id, fleet_id, brand, model, year, power, deal, price, deposit, term_weeks, mileage, status, vip_until, kasko, tpvca, ta, created_at)` ·
`cars(id, fleet_id, plate, listing_id, driver_id, status)` · `documents(id, owner_id, car_id, type, s3_key, expires)` ·
`payments(id, user_id, kind, amount, status, provider_ref)` · `leads(id, listing_id, driver_id, unlocked)`
