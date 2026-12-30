"use client";

import { useEffect, useRef, useState } from "react";

type QualityMode = "saver" | "auto" | "hd";

interface IntroVideoCardProps {
  introVideoUrl: string;
  saverVideoUrl?: string; // Хүсвэл 480p/720p тусдаа линк өгч болно
  lesson1VideoUrl: string;
}

export function IntroVideoCard({
  introVideoUrl,
  saverVideoUrl,
  lesson1VideoUrl,
}: IntroVideoCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [quality, setQuality] = useState<QualityMode>("auto");

  const activeSrc =
    quality === "saver" && saverVideoUrl ? saverVideoUrl : introVideoUrl;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const currentTime = video.currentTime || 0;
    const wasPlaying = !video.paused;

    video.muted = isMuted;
    video.src = activeSrc;
    video.load();

    const onLoaded = () => {
      if (currentTime > 0 && currentTime < (video.duration || Infinity)) {
        video.currentTime = currentTime;
      }
      if (wasPlaying || quality === "auto") {
        video
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    };

    video.addEventListener("loadedmetadata", onLoaded, { once: true });
    return () => video.removeEventListener("loadedmetadata", onLoaded);
  }, [activeSrc, quality]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);

    if (!nextMuted && video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const cycleQuality = () => {
    setQuality((prev) =>
      prev === "auto" ? "saver" : prev === "saver" ? "hd" : "auto"
    );
  };

  const qualityLabel =
    quality === "saver"
      ? "📉 Дүрслэл: Бага (Saver)"
      : quality === "hd"
        ? "✨ Дүрслэл: Өндөр (HD)"
        : "⚡ Дүрслэл: Авто";

  return (
    <div className="bg-[#181818] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
      <div
        onClick={togglePlay}
        className="relative aspect-video bg-black cursor-pointer group"
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          controls={false}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className={`w-full h-full object-cover transition duration-300 ${
            quality === "saver" && !saverVideoUrl
              ? "blur-[0.6px] contrast-90 brightness-95"
              : ""
          }`}
        />

        {!isPlaying && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center transition group-hover:bg-black/30">
            <div className="w-14 h-14 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center font-black text-lg shadow-lg">
              ▶
            </div>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            className="text-xs font-bold bg-white/10 hover:bg-white/15 text-white px-3 py-2 rounded-lg transition cursor-pointer"
          >
            {isPlaying ? "⏸ Зогсоох" : "▶ Үзэх"}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="text-xs font-bold bg-white/10 hover:bg-white/15 text-stone-200 px-3 py-2 rounded-lg transition cursor-pointer"
          >
            {isMuted ? "🔇 Дуу асаах" : "🔊 Дуу хаах"}
          </button>

          <button
            type="button"
            onClick={cycleQuality}
            className="text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-400/30 px-3 py-2 rounded-lg transition cursor-pointer"
          >
            {qualityLabel}
          </button>
        </div>

        <a
          href={lesson1VideoUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-bold text-amber-400 hover:text-amber-300"
        >
          1-р хичээл нээх →
        </a>
      </div>
    </div>
  );
}