-- daily payment reminders (pg_cron, UTC)
create extension if not exists pg_cron;
select cron.schedule('moroza-payment-reminders', '0 6 * * *', 'select private.queue_payment_reminders()');
