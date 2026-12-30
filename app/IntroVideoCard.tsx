"use client";

import { useRef, useState } from "react";

type IntroVideoCardProps = {
  introVideoUrl: string;
  lesson1VideoUrl: string;
  introPosterUrl?: string;
  lesson1PosterUrl?: string;
};

export function IntroVideoCard({
  introVideoUrl,
  lesson1VideoUrl,
  introPosterUrl,
  lesson1PosterUrl,
}: IntroVideoCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"intro" | "lesson1">("intro");
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.8);

  const previewVideoRef = useRef<HTMLVideoElement | null>(null);

  const openModal = (mode: "intro" | "lesson1") => {
    if (previewVideoRef.current) {
      previewVideoRef.current.muted = true;
    }
    setIsMuted(true);
    setModalMode(mode);
    setIsModalOpen(true);
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (previewVideoRef.current) {
      previewVideoRef.current.muted = nextMuted;
      if (!nextMuted) {
        const nextVol = volume === 0 ? 0.8 : volume;
        setVolume(nextVol);
        previewVideoRef.current.volume = nextVol;
      }
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    const shouldMute = nextVol === 0;
    setIsMuted(shouldMute);
    if (previewVideoRef.current) {
      previewVideoRef.current.volume = nextVol;
      previewVideoRef.current.muted = shouldMute;
    }
  };

  const activeUrl = modalMode === "intro" ? introVideoUrl : lesson1VideoUrl;
  const activePoster =
    modalMode === "intro" ? introPosterUrl : lesson1PosterUrl;
  const activeTitle =
    modalMode === "intro"
      ? "Bless — Танилцуулга видео"
      : "№1 Үнэгүй хичээл — Гитар хөглөх ба Анхны алхам";

  return (
    <>
      <div className="rounded-2xl border border-amber-400/30 bg-[#141414] p-4 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-md bg-amber-500 px-2.5 py-1 text-xs font-bold text-black">
            ТАНИЛЦУУЛГА ВИДЕО
          </span>
          <span className="text-xs text-neutral-400">R2 · MP4</span>
        </div>

        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
          <video
            ref={previewVideoRef}
            src={introVideoUrl}
            poster={introPosterUrl}
            autoPlay
            muted={isMuted}
            loop
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />

          <div className="absolute bottom-3 right-3 flex items-center gap-2 rounded-lg bg-black/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
            <button
              type="button"
              onClick={toggleMute}
              className="hover:text-amber-400"
            >
              {isMuted ? "🔇 Дуу асаах" : "🔊 Дуутай"}
            </button>

            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              aria-label="Дууны түвшин"
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="h-1.5 w-20 cursor-pointer accent-amber-400"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => openModal("intro")}
            className="rounded-lg bg-amber-500 px-3.5 py-2 text-sm font-semibold text-black hover:bg-amber-400"
          >
            Дуутай үзэх
          </button>

          <button
            type="button"
            onClick={() => openModal("lesson1")}
            className="rounded-lg border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:border-amber-400"
          >
            №1 Үнэгүй хичээл
          </button>
        </div>
      </div>

      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-2xl border border-neutral-800 bg-[#121212] p-4 text-white shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <h3 className="text-base font-semibold">{activeTitle}</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg border border-neutral-700 px-3 py-1 text-sm text-neutral-300 hover:bg-neutral-800 hover:text-white"
              >
                Хаах ✕
              </button>
            </div>

            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
              <video
                key={activeUrl}
                src={activeUrl}
                poster={activePoster}
                controls
                autoPlay
                playsInline
                preload="metadata"
                className="h-full w-full"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}