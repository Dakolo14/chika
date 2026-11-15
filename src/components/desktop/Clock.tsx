"use client";

import { useEffect, useState } from "react";

export default function Clock({ format = "short" }: { format?: "short" | "long" }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 15_000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);
  if (!now) return <span>--:--</span>;
  const time = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return <span>{format === "long" ? `${now.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })} ${time}` : time}</span>;
}
