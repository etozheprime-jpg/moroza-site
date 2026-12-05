"use client";

import { useEffect, useState } from "react";

// Computed in the browser: the site is pre-rendered, so build-time "ago" would go stale.
export function TimeAgo({ iso, labels, fallback }: { iso: string; labels: { justNow: string; minutes: string; hours: string; days: string }; fallback: string }) {
  const [text, setText] = useState(fallback);
  useEffect(() => {
    const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (mins < 2) setText(labels.justNow);
    else if (mins < 60) setText(`${mins} ${labels.minutes}`);
    else if (mins < 60 * 24) setText(`${Math.round(mins / 60)} ${labels.hours}`);
    else setText(`${Math.round(mins / 1440)} ${labels.days}`);
  }, [iso, labels]);
  return <time dateTime={iso} suppressHydrationWarning>{text}</time>;
}
