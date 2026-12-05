import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/logo";

export default async function NotFound() {
  const t = await getTranslations("errors");
  return (
    <div className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <Logo className="justify-center" />
        <p className="mt-10 text-6xl font-semibold tabular text-brand">404</p>
        <h1 className="mt-3 text-2xl font-semibold">{t("notFoundTitle")}</h1>
        <p className="mt-2 text-muted">{t("notFoundText")}</p>
        <Button asChild className="mt-6"><Link href="/">{t("backHome")}</Link></Button>
      </div>
    </div>
  );
}
