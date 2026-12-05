import "../globals.css";

// Root-only layout for "/" (language redirect) and the global 404 page.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="lt">
      <body className="antialiased">{children}</body>
    </html>
  );
}
