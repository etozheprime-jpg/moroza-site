import { getTranslations } from "next-intl/server";
import { FlaskConical } from "lucide-react";
import { DEMO_MODE } from "@/lib/supabase/env";

export async function DemoBanner() {
  if (!DEMO_MODE) return null;
  const t = await getTranslations("common");
  return (
    <div className="bg-ink px-4 py-1.5 text-center text-xs text-bg">
      <FlaskConical className="mr-1.5 inline size-3.5 -translate-y-px" />{t("demoBanner")}
    </div>
  );
}
