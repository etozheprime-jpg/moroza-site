import { ChevronDown } from "lucide-react";
import { JsonLd } from "@/lib/seo";

export function Faq({ items }: { items: { id: string; question: string; answer: string }[] }) {
  return (
    <div className="divide-y divide-border rounded-[var(--radius-card)] border border-border bg-surface">
      {items.map((f) => (
        <details key={f.id} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
            {f.question}
            <ChevronDown className="size-4 shrink-0 text-subtle transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-muted">{f.answer}</p>
        </details>
      ))}
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
      }} />
    </div>
  );
}
