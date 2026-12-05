import type { Metadata } from "next";
import { BASE_PATH } from "@/lib/i18n/config";

// Static hosting has no server redirects: pick the language in the browser.
const script = `(function(){var l=(navigator.language||'lt').slice(0,2).toLowerCase();var m={lt:'lt',ru:'ru',en:'en'};location.replace('${BASE_PATH}/lt/'+(m[l]||'lt')+'/');})();`;

export const metadata: Metadata = {
  title: "MOROZA",
  alternates: { canonical: "/lt/lt/" },
  robots: { index: false, follow: true },
};

export default function Root() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <noscript><meta httpEquiv="refresh" content={`0; url=${BASE_PATH}/lt/lt/`} /></noscript>
      <p style={{ fontFamily: "system-ui", padding: 24 }}>
        <a href={`${BASE_PATH}/lt/lt/`}>MOROZA</a>
      </p>
    </>
  );
}
