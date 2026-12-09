"use client";

import { useEffect, useRef, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { cx } from "@/components/ui/cx";
import { ArrowDown } from "@/components/ui/icons";
import poster from "../../_media/poster.jpg";
import { useDemo } from "../state";
import { INN, roomById, type ChapterId } from "../tokens";
import { formatClock, nextSunEvent, sunToday } from "../solar";
import { modeWords, presetClock, TIME_PRESETS } from "../time";
import { RoomPicker } from "./RoomPicker";
import { TimeScrubber } from "./TimeScrubber";
import { SectionLink } from "./Nav";
import s from "../lanthorn.module.css";

/** three.js and the scene: a chunk of their own, never fetched without WebGL. */
const Scene = dynamic(() => import("../scene/Scene"), { ssr: false, loading: () => null });

export function LightChip({ className }: { className?: string }) {
  const { mode, now } = useDemo();
  let text: ReactNode;
  if (mode === "now") {
    const next = nextSunEvent(now);
    text = (
      <>
        The light in Old Saybrook right now <span aria-hidden="true">·</span>{" "}
        <strong>
          {next.kind === "sunset" ? "Sunset" : "Sunrise"} {formatClock(next.at)}
        </strong>
      </>
    );
  } else {
    const label = TIME_PRESETS.find((p) => p.id === mode)!.label;
    text = (
      <>
        {label} in Old Saybrook today <span aria-hidden="true">·</span> <strong>{presetClock(mode, now)}</strong>
      </>
    );
  }
  return (
    <p className={cx(s.chip, className)}>
      <span aria-hidden="true" className={cx(s.chipDot, mode === "now" && s.chipDotLive)} />
      <span>{text}</span>
    </p>
  );
}

/** For screen readers: what the (hidden) 3D view is showing. */
function LiveSummary() {
  const { room, mode, now } = useDemo();
  const name = roomById(room).name;
  return (
    <p className="sr-only" aria-live="polite">
      {`${name} ${modeWords(mode, now)}. Sunset in Old Saybrook today is at ${formatClock(sunToday(now).sunset)}.`}
    </p>
  );
}

function Still() {
  return (
    <div className={s.still}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a plain still for devices without WebGL */}
      <img src={poster.src} alt="" width={poster.width} height={poster.height} className={s.stillImg} />
      <p className={s.stillNote}>
        This device can’t show the 3D tour, so here is a still of the room at golden hour. Everything else on the
        page works.
      </p>
    </div>
  );
}

function Chapter({
  id,
  index,
  label,
  title,
  children,
  wide = false,
  tall = "150",
}: {
  id: ChapterId;
  index: number;
  label: string;
  title: ReactNode;
  children: ReactNode;
  wide?: boolean;
  tall?: "100" | "130" | "150";
}) {
  const { idFor } = useDemo();
  return (
    <section
      data-ln-chapter={id}
      data-ln-section={id}
      aria-labelledby={idFor(`${id}-title`)}
      className={cx(s.chapter, tall === "100" ? s.chapter100 : tall === "130" ? s.chapter130 : s.chapter150)}
    >
      <div className={cx(s.card, wide && s.cardWide, index % 2 === 1 && s.cardRight)}>
        <p className={s.cardLabel}>
          <span aria-hidden="true">{String(index + 1).padStart(2, "0")} · </span>
          {label}
        </p>
        <h3 id={idFor(`${id}-title`)} data-ln-focus={id} tabIndex={-1} className={s.cardTitle}>
          {title}
        </h3>
        {children}
      </div>
    </section>
  );
}

/**
 * The scroll-driven tour: a sticky full-frame 3D stage with the chapters
 * scrolling over it. The frame's scroll position (not the window's) drives
 * the camera; chapter tops are the camera's resting points.
 */
export function Tour({ webgl }: { webgl: boolean }) {
  const { setTour, sceneStatus, setSceneStatus, now, go, idFor } = useDemo();
  const tourRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tour = tourRef.current;
    const viewport = tour?.closest<HTMLElement>("[data-lab-viewport]");
    if (!tour || !viewport) return;
    let span = 1;
    const progress = () => {
      const into = viewport.getBoundingClientRect().top - tour.getBoundingClientRect().top;
      return Math.min(1, Math.max(0, into / span));
    };
    const onScroll = () => setTour(progress());
    const measure = () => {
      span = Math.max(1, tour.offsetHeight - viewport.clientHeight);
      const top = tour.getBoundingClientRect().top;
      const keyframes = Array.from(tour.querySelectorAll<HTMLElement>("[data-ln-chapter]")).map((c) =>
        Math.min(1, Math.max(0, (c.getBoundingClientRect().top - top) / span)),
      );
      setTour(progress(), keyframes);
    };
    measure();
    viewport.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    ro.observe(tour);
    return () => {
      viewport.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, [setTour]);

  const showScene = webgl && sceneStatus !== "lost" && sceneStatus !== "none";
  const sunset = formatClock(sunToday(now).sunset);

  return (
    <div ref={tourRef} data-ln-tour className={s.tour}>
      <div className={s.stage}>
        {showScene ? (
          <Scene onFirstFrame={() => setSceneStatus("ready")} onLost={() => setSceneStatus("lost")} />
        ) : (
          <Still />
        )}
        <div aria-hidden="true" className={s.scrimTop} />
        <div aria-hidden="true" className={s.scrimBottom} />
        <LiveSummary />
      </div>

      <div className={s.chapters}>
        <section data-ln-chapter="arrive" data-ln-section="arrive" aria-labelledby={idFor("arrive-title")} className={cx(s.chapter, s.chapter130, s.arrive)}>
          <div className={s.arriveInner}>
            <LightChip className={s.arriveChip} />
            <p className={s.arriveEyebrow}>{INN.place}</p>
            <h3 id={idFor("arrive-title")} data-ln-focus="arrive" tabIndex={-1} className={s.arriveTitle}>
              {INN.name}
            </h3>
            <p className={s.arriveTagline}>{INN.tagline}</p>
            <p className={s.arriveBody}>
              Seven rooms in a shingled house above the dunes, every one of them facing the water. Step inside: the
              light in the room is the light in Old Saybrook right now.
            </p>
            <p className={s.scrollCue} aria-hidden="true">
              <ArrowDown strokeWidth={1.5} />
              Scroll to open the door
            </p>
          </div>
        </section>

        <Chapter id="rooms" index={1} label="The rooms" title="Four kinds of room, all facing the water." wide>
          <p className={s.cardBody}>Choose one and the room changes around you.</p>
          <RoomPicker />
        </Chapter>

        <Chapter id="view" index={2} label="The view" title="South-west, over the water.">
          <p className={s.cardBody}>
            From the window: the mouth of the river, the breakwater light and the Sound to the horizon. The sun on the
            floor is where today’s sun would put it, at the hour you choose. Sunset today is at {sunset}.
          </p>
          <button type="button" className={s.cardAction} onClick={() => go("light")}>
            Try another hour
          </button>
        </Chapter>

        <Chapter id="balcony" index={3} label="The balcony" title="After dark, the light comes round.">
          <p className={s.cardBody}>
            Every room opens onto the long balcony. From dusk the breakwater light sweeps the water every eight
            seconds, and there are blankets by the door.
          </p>
        </Chapter>

        <Chapter id="house" index={4} label="The house" title="Lit up among the dunes." tall="100">
          <p className={s.cardBody}>
            A shingled house on the point, built for a river pilot and kept as an inn: seven rooms, a long kitchen
            table, and a lantern by the door from dusk.
          </p>
          <div className={s.cardActions}>
            <SectionLink to="book" className={s.buttonLight}>
              Book a stay
            </SectionLink>
            <SectionLink to="about" className={s.cardAction}>
              About the house
            </SectionLink>
          </div>
        </Chapter>
      </div>

      <div className={s.dock}>
        <TimeScrubber />
      </div>
    </div>
  );
}
