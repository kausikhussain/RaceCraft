"use client";

import React, { useEffect, useRef, useState } from "react";
import { OFFERS_STRIP } from "@/data/siteConfig";
import { frameState } from "@/state/frameState";
import { useShowroomStore } from "@/state/showroomStore";
import "./OffersBand.css";

export function OffersBand() {
  const bandRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const setARef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useShowroomStore((s) => s.reducedMotion);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const band = bandRef.current;
    const track = trackRef.current;
    const setA = setARef.current;
    if (!band || !track || !setA || reducedMotion || paused) return;

    let rafId = 0;
    let x = 0;
    let speed = 70;
    let direction = 1;
    let lastNow = performance.now();
    let visible = true;

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              visible = Boolean(entries[0]?.isIntersecting);
            },
            { rootMargin: "60px" }
          )
        : null;
    io?.observe(band);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!visible) {
        lastNow = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const setWidth = Math.max(1, setA.offsetWidth);
      const v = frameState.scrollVelocity;
      if (Math.abs(v) > 0.5) direction = Math.sign(v);

      const targetSpeed = direction * (70 + Math.min(Math.abs(v) * 26, 1500));
      speed += (targetSpeed - speed) * 0.08;
      x -= speed * dt;
      while (x <= -setWidth) x += setWidth;
      while (x > 0) x -= setWidth;

      const lean = Math.max(-16, Math.min(16, -v * 0.4));
      track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) skewX(${lean.toFixed(1)}deg)`;
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      io?.disconnect();
    };
  }, [paused, reducedMotion]);

  const renderSet = (hidden: boolean) => (
    <div ref={hidden ? undefined : setARef} className="ktm-offers-set" aria-hidden={hidden || undefined}>
      {OFFERS_STRIP.map((item) => (
        <React.Fragment key={`${hidden ? "b" : "a"}-${item}`}>
          <span className="ktm-offers-item">{item}</span>
          <span className="ktm-offers-sep" aria-hidden="true">
            ////
          </span>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div
      ref={bandRef}
      className="ktm-offers-band on-orange"
      data-section-sleep="true"
      data-asleep="false"
      role="region"
      aria-label="KTM India highlights strip"
    >
      <div className="ktm-offers-inner">
        <button
          type="button"
          className="ktm-offers-pause-btn"
          aria-pressed={paused}
          aria-label={paused ? "Resume scrolling highlights" : "Pause scrolling highlights"}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? "Play" : "Pause"}
        </button>
        <div className="ktm-offers-viewport">
          <div ref={trackRef} className="ktm-offers-track">
            {renderSet(false)}
            {renderSet(true)}
          </div>
        </div>
      </div>
    </div>
  );
}
