import type { ReactNode } from "react";
import "./globals.css";

// The <html> element lives in [locale]/layout.tsx so that lang is correct per locale.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
