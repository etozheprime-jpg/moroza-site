-- live chat in deals (RLS still applies to realtime subscribers)
alter publication supabase_realtime add table public.deal_messages;
