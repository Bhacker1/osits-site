"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "../ui/icons";
import { cx } from "../ui/cx";
import s from "./ads.module.css";

/** Only one example plays with sound at a time: turning one up mutes the last. */
let withSound: HTMLVideoElement | null = null;

/**
 * An example ad on /ads. Nothing loads until it's needed (preload="none",
 * a poster frame instead). With motion allowed it plays muted and looped
 * while most of it is on screen, and pauses when it scrolls away; under
 * reduced motion it waits for Play. A visible pause button covers WCAG
 * 2.2.2 (moving content over 5 s). The sound button only exists for files
 * that have sound. The lamp line along the bottom is the playhead.
 */
export function AdVideo({
  src,
  poster,
  width,
  height,
  title,
  sound,
  className,
}: {
  src: string;
  poster: string;
  width: number;
  height: number;
  title: string;
  sound: boolean;
  className?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  /** Set when the viewer pauses, so scrolling back doesn't restart it. */
  const heldByViewer = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let frame = 0;
    const draw = () => {
      if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      frame = v.paused ? 0 : requestAnimationFrame(draw);
    };
    const onPlay = () => {
      setPlaying(true);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    const onPause = () => {
      setPlaying(false);
      cancelAnimationFrame(frame);
      draw();
    };
    const onVolume = () => setMuted(v.muted);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("volumechange", onVolume);

    let io: IntersectionObserver | undefined;
    if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry && entry.intersectionRatio >= 0.6) {
            if (!heldByViewer.current) v.play().catch(() => {});
          } else if (!v.paused) {
            v.pause();
          }
        },
        { threshold: [0, 0.6] },
      );
      io.observe(v);
    }
    return () => {
      io?.disconnect();
      cancelAnimationFrame(frame);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("volumechange", onVolume);
      if (withSound === v) withSound = null;
    };
  }, []);

  function togglePlay() {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      heldByViewer.current = false;
      v.play().catch(() => {});
    } else {
      heldByViewer.current = true;
      v.pause();
    }
  }

  function toggleSound() {
    const v = video.current;
    if (!v) return;
    if (v.muted) {
      if (withSound && withSound !== v) withSound.muted = true;
      withSound = v;
      v.muted = false;
      heldByViewer.current = false;
      if (v.paused) v.play().catch(() => {});
    } else {
      v.muted = true;
    }
  }

  return (
    <div className={cx(s.player, className)} style={{ aspectRatio: `${width} / ${height}` }}>
      <video
        ref={video}
        src={src}
        poster={poster}
        width={width}
        height={height}
        muted
        loop
        playsInline
        preload="none"
        aria-label={`${title}, an example ad`}
        className={s.video}
        onClick={togglePlay}
      />
      {playing ? null : (
        <button type="button" onClick={togglePlay} className={s.bigPlay} aria-label={`Play ${title}`}>
          <span className={s.bigPlayDisc}>
            <Play aria-hidden="true" strokeWidth={1.75} className="size-6 translate-x-px" />
          </span>
        </button>
      )}
      <div className={s.controls}>
        <button
          type="button"
          onClick={togglePlay}
          className={s.control}
          aria-label={playing ? `Pause ${title}` : `Play ${title}`}
        >
          {playing ? (
            <Pause aria-hidden="true" strokeWidth={1.75} className="size-4" />
          ) : (
            <Play aria-hidden="true" strokeWidth={1.75} className="size-4" />
          )}
        </button>
        {sound ? (
          <button
            type="button"
            onClick={toggleSound}
            className={s.control}
            aria-label={muted ? `Turn the sound on for ${title}` : `Mute ${title}`}
            aria-pressed={!muted}
          >
            {muted ? (
              <VolumeX aria-hidden="true" strokeWidth={1.75} className="size-4" />
            ) : (
              <Volume2 aria-hidden="true" strokeWidth={1.75} className="size-4" />
            )}
            <span className={s.controlText}>{muted ? "Sound on" : "Sound off"}</span>
          </button>
        ) : null}
      </div>
      <span aria-hidden="true" className={s.track}>
        <span ref={bar} className={s.bar} />
      </span>
    </div>
  );
}
