"use client";

import Image from "next/image";
import { useState } from "react";
import { videos } from "@/constants/content";
import type { Video } from "@/types";
import { siteConfig } from "@/constants/site";
import { cn, formatViews } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Videos() {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const video = videos[current];

  const watchUrl = `https://www.youtube.com/watch?v=${video.youtubeId}`;

  // Picking a video from the list starts it straight away (if YouTube lets us embed it)
  const selectVideo = (index: number) => {
    const next = videos[index];
    setCurrent(index);
    setPlaying(next.embeddable);
    if (!next.embeddable) {
      window.open(`https://www.youtube.com/watch?v=${next.youtubeId}`, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section id="videos" className="bg-light-surface py-section-xl">
      <div className="mx-auto max-w-7xl px-gutter-lg">
        <div className="mb-section-sm flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end">
          <SectionHeading
            title="Watch Hometech in Action"
            description="Home tours, buying guides and renovation tips from our YouTube channel."
            descriptionSize="md"
          />
          <Reveal delay={150} className="shrink-0">
            <a
              href={siteConfig.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-gutter-sm rounded bg-deep-navy px-gutter-lg py-3 text-pure-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-20"
            >
              <svg
                className="h-5 w-5 fill-current text-warm-gold transition-transform duration-300 group-hover:scale-110"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
              </svg>
              <span className="font-label text-label-md">
                Subscribe on YouTube
              </span>
            </a>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
          <Reveal from="left" className="lg:col-span-7">
            <div className="overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface-container-low shadow-[0_8px_30px_rgba(11,31,58,0.06)]">
              <div className="group relative aspect-video overflow-hidden bg-deep-navy">
                {playing && video.embeddable ? (
                  <iframe
                    key={video.youtubeId}
                    src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full animate-fade-swap border-0"
                  />
                ) : (
                  <ThumbnailAction video={video} watchUrl={watchUrl} onPlay={() => setPlaying(true)}>
                    <Image
                      key={video.thumbnail}
                      src={video.thumbnail}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 58vw, 100vw"
                      className="animate-fade-swap object-cover opacity-90 transition-transform duration-700 ease-smooth group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-deep-navy/35 transition-colors duration-300 group-hover:bg-deep-navy/20">
                      <span className="flex h-16 w-16 animate-pulse-ring items-center justify-center rounded-full bg-warm-gold text-deep-navy shadow-lg transition-transform duration-300 group-hover:scale-110">
                        <Icon
                          name={video.embeddable ? "play_arrow" : "open_in_new"}
                          filled
                          className={video.embeddable ? "text-headline-md" : "text-headline-sm"}
                        />
                      </span>
                    </span>
                    {!video.embeddable && (
                      <span className="absolute bottom-3 left-3 rounded bg-pure-white/95 px-2.5 py-1 font-label text-label-sm text-deep-navy">
                        Watch on YouTube
                      </span>
                    )}
                    <span className="absolute bottom-3 right-3 rounded bg-deep-navy/90 px-2.5 py-1 font-label text-label-sm tabular-nums text-pure-white">
                      {video.duration}
                    </span>
                  </ThumbnailAction>
                )}
              </div>
              <div key={video.title} className="animate-fade-swap p-gutter-lg">
                <h3 className="font-headline text-title-lg text-deep-navy">
                  {video.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {formatViews(video.views)} • {video.category}
                </p>
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col gap-gutter-sm lg:col-span-5">
            <p className="flex items-center justify-between font-label text-label-md text-light-on-surface-variant">
              <span>
                <span className="text-deep-navy">{videos.length} videos</span>{" "}
                with 1 lakh+ views
              </span>
              <span className="text-label-sm">Scroll for more ↓</span>
            </p>
            <div className="video-list flex max-h-[480px] flex-col gap-gutter-sm overflow-y-auto overscroll-contain pr-1 lg:max-h-[456px]">
              {videos.map((item, i) => {
                const active = i === current;
                return (
                  <Reveal
                    key={item.youtubeId}
                    from="right"
                    delay={Math.min(i, 5) * 80}
                  >
                    <button
                      type="button"
                      onClick={() => selectVideo(i)}
                      aria-pressed={active}
                      className={cn(
                        "group flex w-full items-center gap-gutter-md rounded-lg border-2 p-3 text-left outline-none transition-all duration-300 focus-visible:ring-4 focus-visible:ring-warm-gold/30",
                        active
                          ? "border-warm-gold bg-light-surface-container-low"
                          : "border-light-outline-variant bg-light-surface hover:translate-x-1 hover:border-warm-gold/70",
                      )}
                    >
                      <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded">
                        <Image
                          src={item.thumbnail}
                          alt=""
                          fill
                          sizes="112px"
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <span
                          className={cn(
                            "absolute inset-0 flex items-center justify-center bg-deep-navy/50 transition-opacity duration-300",
                            active
                              ? "opacity-100"
                              : "opacity-0 group-hover:opacity-100",
                          )}
                        >
                          <Icon
                            name={
                              active && playing ? "equalizer" : "play_arrow"
                            }
                            filled
                            className="text-warm-gold"
                          />
                        </span>
                        <span className="absolute bottom-1 right-1 rounded-sm bg-deep-navy/90 px-1 font-label text-[10px] leading-4 tabular-nums text-pure-white">
                          {item.duration}
                        </span>
                      </div>
                      <div className="min-w-0">
                        {active && playing && (
                          <span className="font-label text-label-sm text-secondary-40">
                            Now playing
                          </span>
                        )}
                        <p className="line-clamp-1 font-headline text-title-md text-deep-navy">
                          {item.shortTitle}
                        </p>
                        <span className="font-label text-label-sm tabular-nums text-light-on-surface-variant">
                          {formatViews(item.views)} • {item.category}
                          {!item.embeddable && " • Opens on YouTube ↗"}
                        </span>
                      </div>
                    </button>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

type ThumbnailActionProps = {
  video: Video;
  watchUrl: string;
  onPlay: () => void;
  children: React.ReactNode;
};

const thumbnailClass = "absolute inset-0 block h-full w-full cursor-pointer outline-none";

/** Plays inline when YouTube allows embedding, otherwise links out to YouTube. */
function ThumbnailAction({ video, watchUrl, onPlay, children }: ThumbnailActionProps) {
  if (!video.embeddable) {
    return (
      <a
        href={watchUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Watch on YouTube: ${video.title}`}
        className={thumbnailClass}
      >
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onPlay} aria-label={`Play video: ${video.title}`} className={thumbnailClass}>
      {children}
    </button>
  );
}
