"use client";

import { useEffect, useRef } from "react";

type Props = {
  src: string;
  poster?: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  className?: string;
  /** cover = fill the box (wallpapers), contain = letterbox (players). */
  fit?: "cover" | "contain";
};

/**
 * Plays MP4 directly and HLS (.m3u8) via native support (Safari/iOS) or hls.js.
 * HLS is the recommended delivery for 4K: the player picks a rendition that fits
 * the viewer's bandwidth instead of pulling a ~1GB file.
 */
export default function VideoPlayer({
  src,
  poster,
  autoPlay = false,
  loop = false,
  muted = false,
  controls = true,
  className,
  fit = "contain",
}: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const isHls = src.includes(".m3u8");
    if (!isHls || video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      return;
    }
    let destroyed = false;
    let hls: { destroy: () => void } | undefined;
    import("hls.js").then(({ default: Hls }) => {
      if (destroyed || !Hls.isSupported()) return;
      const h = new Hls({ capLevelToPlayerSize: true });
      h.loadSource(src);
      h.attachMedia(video);
      hls = h;
    });
    return () => {
      destroyed = true;
      hls?.destroy();
    };
  }, [src]);

  return (
    <video
      ref={ref}
      className={className}
      poster={poster}
      autoPlay={autoPlay}
      loop={loop}
      muted={muted || autoPlay}
      playsInline
      controls={controls}
      preload={autoPlay ? "auto" : "metadata"}
      style={{ width: "100%", height: "100%", objectFit: fit, display: "block", background: "#000" }}
    />
  );
}
