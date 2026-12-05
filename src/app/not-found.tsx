import Link from "next/link";
import "./globals.css";

export default function RootNotFound() {
  return (
    <html lang="en"><body className="grid min-h-dvh place-items-center text-center">
      <div><p className="text-6xl font-semibold">404</p><Link href="/en" className="mt-4 inline-block underline">MOROZA</Link></div>
    </body></html>
  );
}
