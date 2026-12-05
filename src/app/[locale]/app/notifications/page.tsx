import { getTranslations, setRequestLocale } from "next-intl/server";
import { Bell } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import { EmptyState, PageHeader } from "@/components/ui/misc";
import { notificationHref, notificationText } from "@/components/app/notification-text";
import { fmtDateTime } from "@/components/app/shared";
import { MarkAllRead } from "@/components/app/mark-read";
import { cn } from "@/lib/cn";

export default async function NotificationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const s = (await getSession())!;
  const t = await getTranslations("app");
  const tn = await getTranslations("notify");
  const ts = await getTranslations("deal.status");
  const supabase = await createClient();
  const { data } = await supabase.from("notifications").select("*").eq("user_id", s.userId).order("created_at", { ascending: false }).limit(100);
  const notes = data ?? [];
  return (
    <div>
      <PageHeader title={t("notifications")} actions={notes.some((n) => !n.read_at) ? <MarkAllRead /> : null} />
      {notes.length === 0 ? <EmptyState icon={<Bell className="size-6" />} title={t("noNotifications")} /> : (
        <ul className="divide-y divide-border rounded-[var(--radius-card)] border border-border bg-surface">
          {notes.map((n) => {
            const text = notificationText(tn as never, ts as never, n, locale);
            return (
              <li key={n.id} className={cn("flex gap-3 px-4 py-3.5 text-sm", !n.read_at && "bg-brand-soft/40")}>
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read_at ? "bg-transparent" : "bg-brand")} />
                <div className="min-w-0 flex-1">{n.link ? <Link href={notificationHref(n.link) as never} className="hover:text-brand">{text}</Link> : text}</div>
                <span className="shrink-0 text-xs text-subtle">{fmtDateTime(n.created_at, locale)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
