-- Provider payments (service role only), payment reminders, self-service roles

create or replace function public.record_provider_payment(p_provider text, p_provider_ref text, p_obligation uuid,
  p_amount bigint, p_currency text, p_status public.payment_status, p_raw jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare o public.payment_obligations%rowtype; v_pay uuid;
begin
  select * into o from public.payment_obligations where id = p_obligation;
  insert into public.payments (obligation_id, deal_id, provider, provider_ref, amount_cents, currency, status, succeeded_at, raw)
  values (o.id, o.deal_id, p_provider, p_provider_ref, greatest(p_amount, 1), coalesce(p_currency, 'EUR'), p_status,
          case when p_status = 'succeeded' then now() end, coalesce(p_raw, '{}'::jsonb))
  on conflict (provider, provider_ref) do update set status = excluded.status,
    succeeded_at = coalesce(public.payments.succeeded_at, excluded.succeeded_at), raw = excluded.raw
  returning id into v_pay;
  if p_status = 'succeeded' and o.id is not null then
    update public.platform_fees set status = 'accrued' where obligation_id = o.id and status = 'expected';
    insert into public.deal_events (deal_id, actor_id, type, data)
    values (o.deal_id, null, 'payment_succeeded', jsonb_build_object('amount_cents', p_amount, 'provider', p_provider, 'obligation', o.id));
    perform private.notify_other_party(o.deal_id, 'payment_succeeded', jsonb_build_object('amount_cents', p_amount));
  end if;
end;
$$;
revoke execute on function public.record_provider_payment(text, text, uuid, bigint, text, public.payment_status, jsonb) from public, anon, authenticated;
grant execute on function public.record_provider_payment(text, text, uuid, bigint, text, public.payment_status, jsonb) to service_role;

-- daily: remind customers 2 days before a payment is due (once per obligation)
create or replace function private.queue_payment_reminders()
returns int language plpgsql security definer set search_path = '' as $$
declare r record; n int := 0;
begin
  for r in
    select o.id, o.amount_cents, o.due_date, d.customer_id, d.number
    from public.payment_obligations o join public.deals d on d.id = o.deal_id
    where d.status = 'active' and o.cancelled_at is null and o.due_date = current_date + 2
      and not exists (select 1 from public.payments p where p.obligation_id = o.id and p.status = 'succeeded')
      and not exists (select 1 from public.offplatform_receipts x where x.obligation_id = o.id)
      and not exists (select 1 from public.notifications nn where nn.user_id = d.customer_id and nn.type = 'payment_due' and nn.params ->> 'obligation' = o.id::text)
  loop
    perform private.notify(r.customer_id, 'payment_due',
      jsonb_build_object('deal', r.number, 'amount_cents', r.amount_cents, 'date', r.due_date, 'obligation', r.id), '/app/deals/' || r.number);
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke execute on function private.queue_payment_reminders() from public, anon, authenticated;

-- users may add the driver or seller role to themselves (fleet role comes with creating/joining a company)
create or replace function public.add_self_role(p_role public.app_role)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'not_authenticated'; end if;
  if p_role not in ('driver', 'seller') then raise exception 'forbidden'; end if;
  insert into public.user_roles (user_id, role) values ((select auth.uid()), p_role) on conflict do nothing;
end;
$$;
revoke execute on function public.add_self_role(public.app_role) from public, anon;
grant execute on function public.add_self_role(public.app_role) to authenticated;

-- public FAQ (real content, editable in the admin panel)
insert into public.faq_items (locale, audience, question, answer, sort) values
 ('en','all','Is MOROZA free for drivers?','Yes. Drivers and buyers never pay MOROZA. Providers pay a plan and a commission only on payments made through MOROZA.',1),
 ('en','all','Does MOROZA own the cars?','No. MOROZA is an independent marketplace. Cars belong to fleets, dealers and private sellers.',2),
 ('en','all','How do I know the price is complete?','Every listing must state deposit, mandatory extras, minimum term, mileage limit and return terms. MOROZA calculates the amount due on day one, the monthly equivalent and the total.',3),
 ('en','all','Can the fleet change the terms after we agreed?','Only with your consent. A change is a new version that you must confirm; until then the agreed version stays in force.',4),
 ('en','all','How are payments handled?','Online payments will go through licensed payment providers. Until they are connected, you pay as agreed and the provider records the payment, which you confirm in the deal.',5),
 ('en','fleet','What does verification check?','A moderator checks your company registration and, for passenger transport, your insurance documents. It is not a rating of service quality.',6),
 ('en','all','Is rent-to-own a loan?','MOROZA does not lend money. Rent-to-own terms are set by the provider; check the total cost and what happens if you stop early.',7),
 ('lt','all','Ar MOROZA vairuotojams nemokama?','Taip. Vairuotojai ir pirkėjai MOROZA niekada nemoka. Tiekėjai moka už planą ir komisinį tik už mokėjimus per MOROZA.',1),
 ('lt','all','Ar MOROZA priklauso automobiliai?','Ne. MOROZA yra nepriklausoma platforma. Automobiliai priklauso autoparkams, prekiautojams ir privatiems pardavėjams.',2),
 ('lt','all','Kaip žinoti, kad kaina išsami?','Kiekviename skelbime privaloma nurodyti užstatą, privalomus mokesčius, minimalų terminą, ridos limitą ir grąžinimo sąlygas. MOROZA apskaičiuoja pirmos dienos sumą, mėnesio ekvivalentą ir bendrą sumą.',3),
 ('lt','all','Ar autoparkas gali pakeisti sąlygas po susitarimo?','Tik su jūsų sutikimu. Pakeitimas yra nauja versija, kurią turite patvirtinti; iki tol galioja suderinta versija.',4),
 ('lt','all','Kaip vyksta mokėjimai?','Internetiniai mokėjimai vyks per licencijuotus mokėjimų paslaugų teikėjus. Kol jie neprijungti, mokate kaip sutarta, tiekėjas užfiksuoja mokėjimą, o jūs jį patvirtinate sandoryje.',5),
 ('lt','fleet','Ką tikrina patikra?','Moderatorius tikrina įmonės registraciją ir, keleivių vežimo atveju, draudimo dokumentus. Tai nėra paslaugų kokybės vertinimas.',6),
 ('lt','all','Ar išperkamoji nuoma yra paskola?','MOROZA neteikia paskolų. Išperkamosios nuomos sąlygas nustato tiekėjas; patikrinkite bendrą kainą ir kas nutinka nutraukus anksčiau.',7),
 ('ru','all','MOROZA бесплатна для водителей?','Да. Водители и покупатели никогда не платят MOROZA. Владельцы платят за тариф и комиссию только с платежей через MOROZA.',1),
 ('ru','all','Автомобили принадлежат MOROZA?','Нет. MOROZA — независимая площадка. Автомобили принадлежат автопаркам, дилерам и частным продавцам.',2),
 ('ru','all','Как понять, что цена полная?','В каждом объявлении обязательно указываются залог, обязательные доплаты, минимальный срок, лимит пробега и условия возврата. MOROZA считает сумму первого дня, стоимость в месяц и итог.',3),
 ('ru','all','Может ли автопарк изменить условия после согласования?','Только с вашего согласия. Изменение — это новая версия, которую вы должны подтвердить; до этого действует согласованная версия.',4),
 ('ru','all','Как проходят платежи?','Онлайн-платежи будут проходить через лицензированных платёжных провайдеров. Пока они не подключены, вы платите как договорились, владелец фиксирует платёж, а вы подтверждаете его в сделке.',5),
 ('ru','fleet','Что проверяет верификация?','Модератор проверяет регистрацию компании и, для перевозки пассажиров, страховые документы. Это не оценка качества услуг.',6),
 ('ru','all','Аренда с выкупом — это кредит?','MOROZA не выдаёт займы. Условия выкупа устанавливает владелец; проверьте итоговую стоимость и что будет при досрочном выходе.',7);
