import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Maximize2,
  MessageCircle,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ASSETS, CONTENT, SUPPORT_WA, type Language } from '../data/translations';

interface ProductInActionSectionProps {
  lang: Language;
}

interface SafariVideoElement extends HTMLVideoElement {
  webkitEnterFullscreen?: () => void;
}

export function ProductInActionSection({ lang }: ProductInActionSectionProps) {
  const t = CONTENT[lang].productInAction;
  const videoRef = useRef<SafariVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
  }, []);

  function handleToggleMute() {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }

  function handleTogglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }

  function handleFullscreen() {
    const video = videoRef.current;
    if (!video) return;
    if (typeof video.requestFullscreen === 'function') {
      video.requestFullscreen().catch(() => {});
    } else if (typeof video.webkitEnterFullscreen === 'function') {
      video.webkitEnterFullscreen();
    }
  }

  return (
    <section id="product-in-action" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-[#0a192f] text-white rounded-3xl border-2 border-[#d4af37]/80 p-6 sm:p-10 shadow-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Portrait 9:16 Video Player */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[320px] sm:max-w-[340px] aspect-[9/16] rounded-2xl overflow-hidden border-2 border-[#d4af37] bg-[#06101f] shadow-2xl group">
              <video
                ref={videoRef}
                src={ASSETS.demoVideo}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onClick={handleTogglePlay}
                aria-label="RUVIX Smart Automatic Water Level Controller Product In Action video"
                className="w-full h-full object-cover cursor-pointer"
              />

              {!isPlaying && (
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label="Play product demo video"
                  className="absolute inset-0 flex items-center justify-center bg-black/35 cursor-pointer"
                >
                  <span className="w-14 h-14 rounded-full bg-[#d4af37] text-[#0a192f] flex items-center justify-center shadow-lg">
                    <Play className="w-6 h-6 ml-0.5 fill-current" />
                  </span>
                </button>
              )}

              {/* Bottom Overlay Controls: Mute/Unmute & Fullscreen */}
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? t.unmuteBtn : t.muteBtn}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a192f]/90 hover:bg-[#112240] text-[#f3e5ab] border border-[#d4af37]/60 text-xs font-bold backdrop-blur-sm transition-colors cursor-pointer"
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{t.unmuteBtn}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-[#4ade80] shrink-0" />
                      <span>{t.muteBtn}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label={t.fullscreenBtn}
                  title={t.fullscreenBtn}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0a192f]/90 hover:bg-[#112240] text-white border border-white/20 text-xs font-semibold backdrop-blur-sm transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.fullscreenBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Story Highlights + Order Now on WhatsApp CTA */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-bold tracking-wide text-[#38bdf8] mb-2">
              {t.kicker}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight text-balance">
              {t.title}
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mt-3">
              {t.subtitle}
            </p>

            <ul className="mt-6 space-y-3">
              {t.highlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-100">
                  <CheckCircle2 className="w-5 h-5 text-[#4ade80] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 pt-6 border-t border-[#d4af37]/25 flex flex-wrap items-center gap-4">
              <a
                href={`https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent(t.orderWaText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#059669] to-[#047857] hover:from-[#047857] hover:to-[#065f46] text-white font-extrabold text-sm sm:text-base shadow-lg transition-transform duration-150 hover:-translate-y-0.5"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>{t.orderWaBtn}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
