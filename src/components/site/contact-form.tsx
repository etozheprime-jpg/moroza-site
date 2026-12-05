"use client";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { submitContact } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/misc";

export function ContactForm() {
  const t = useTranslations("contact");
  const te = useTranslations("errors");
  const [pending, start] = useTransition();
  const [state, setState] = useState<{ ok?: boolean; error?: string; fields?: Record<string, string> }>({});
  if (state.ok) return <Notice tone="ok">{t("sent")}</Notice>;
  return (
    <form className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
      start(async () => setState(await submitContact({ name: f.name, email: f.email, topic: f.topic, message: f.message }) as never));
    }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("name")} error={state.fields?.name ? te("validation") : undefined}><Input name="name" required minLength={2} maxLength={120} autoComplete="name" /></Field>
        <Field label={t("email")} error={state.fields?.email ? te("validation") : undefined}><Input name="email" type="email" required autoComplete="email" /></Field>
      </div>
      <Field label={t("topic")}>
        <Select name="topic" defaultValue="general">
          <option value="general">{t("topicGeneral")}</option>
          <option value="fleet">{t("topicFleet")}</option>
          <option value="deal">{t("topicDeal")}</option>
          <option value="press">{t("topicPress")}</option>
        </Select>
      </Field>
      <Field label={t("message")} error={state.fields?.message ? te("validation") : undefined}><Textarea name="message" required minLength={10} maxLength={4000} rows={6} /></Field>
      {state.error && state.error !== "validation" ? <Notice tone="bad">{te(state.error as "generic")}</Notice> : null}
      <Button type="submit" disabled={pending}>{t("send")}</Button>
    </form>
  );
}
