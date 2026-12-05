import type { ReactNode } from "react";
import { Container, PageHeader } from "@/components/ui/misc";

export function StaticPage({ title, subtitle, children, narrow }: { title: string; subtitle?: string; children: ReactNode; narrow?: boolean }) {
  return (
    <Container className={narrow ? "max-w-3xl py-10" : "py-10"}>
      <PageHeader title={title} subtitle={subtitle} />
      {children}
    </Container>
  );
}
