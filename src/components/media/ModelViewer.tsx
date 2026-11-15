"use client";

import dynamic from "next/dynamic";
import type { ModelCanvasProps } from "./ModelCanvas";

// three.js only runs in the browser; load it lazily so it stays out of the first paint.
const ModelCanvas = dynamic(() => import("./ModelCanvas"), {
  ssr: false,
  loading: () => (
    <div style={{ display: "grid", placeItems: "center", height: "100%", font: "12px monospace", opacity: 0.6 }}>
      loading model…
    </div>
  ),
});

export default function ModelViewer(props: ModelCanvasProps) {
  return <ModelCanvas {...props} />;
}
