"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EDITORIAL_DISPATCHES, OFFICIAL_KTM_LINKS } from "@/data/siteConfig";
import { openReelViewer, useShowroomStore } from "@/state/showroomStore";
import { Headline } from "@/components/text/Headline";
import { Paragraph } from "@/components/text/Paragraph";
import { IconButton } from "@/components/ui/IconButton";
import "./RiderBlogsSection.css";

const RING_COUNT = EDITORIAL_DISPATCHES.length;

export function RiderBlogsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const progressRingRef = useRef<SVGCircleElement | null>(null);
  const centerFillRef = useRef<HTMLDivElement | null>(null);

  const reducedMotion = useShowroomStore((s) => s.reducedMotion);
  const reelViewerIndex = useShowroomStore((s) => s.reelViewerIndex);

  const [paused, setPaused] = useState(false);
  const [centerIndex, setCenterIndex] = useState(0);

  const posRef = useRef(0);
  const goalRef = useRef<number | null>(null);
  const restUntilRef = useRef(0);
  const driftPhaseRef = useRef(0);
  const hoverPauseRef = useRef(false);
  const dragRef = useRef({
    active: false,
    startX: 0,
    lastX: 0,
    startPos: 0,
    vel: 0,
    moved: false,
  });

  const applyLayout = useCallback(() => {
    const pos = posRef.current;
    const width = typeof window !== "undefined" ? window.innerWidth : 1440;
    const cardW = cardRefs.current[0]?.offsetWidth || (width < 700 ? 220 : 270);
    const gap = Math.max(20, width * 0.025);
    const step = cardW + gap;
    const radius = step * 3.1;
    const isPhone = width < 700;

    let closestIdx = 0;
    let minAbs = Infinity;

    for (let i = 0; i < RING_COUNT; i++) {
      const btn = cardRefs.current[i];
      if (!btn) continue;

      let d = i - pos;
      while (d > RING_COUNT / 2) d -= RING_COUNT;
      while (d < -RING_COUNT / 2) d += RING_COUNT;

      if (Math.abs(d) < minAbs) {
        minAbs = Math.abs(d);
        closestIdx = i;
      }

      const angleRad = (d * step) / radius;
      const x = Math.sin(angleRad) * radius;
      const z = (Math.cos(angleRad) - 1) * radius * 0.36;
      const ry = -angleRad * (180 / Math.PI) * 0.45;
      const scale = Math.max(0.76, 1 - Math.abs(d) * 0.09);
      const visibleLimit = isPhone ? 1.8 : 2.8;
      const opacity = Math.abs(d) > visibleLimit ? 0 : Math.max(0.42, 1 - Math.abs(d) * 0.22);

      btn.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      btn.style.opacity = opacity.toFixed(2);
      btn.style.zIndex = String(50 - Math.round(Math.abs(d) * 10));
      btn.style.pointerEvents = Math.abs(d) < visibleLimit ? "auto" : "none";
    }

    setCenterIndex((prev) => (prev === closestIdx ? prev : closestIdx));
  }, []);

  useEffect(() => {
    applyLayout();
    window.addEventListener("resize", applyLayout, { passive: true });
    return () => window.removeEventListener("resize", applyLayout);
  }, [applyLayout]);

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    let rafId = 0;
    let lastNow = performance.now();
    let visible = true;

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              visible = Boolean(entries[0]?.isIntersecting);
            },
            { rootMargin: "100px" }
          )
        : null;
    io?.observe(section);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!visible || reelViewerIndex !== null) {
        lastNow = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      if (!dragRef.current.active) {
        if (goalRef.current !== null) {
          const diff = goalRef.current - posRef.current;
          posRef.current += diff * (1 - Math.exp(-8 * dt));
          if (Math.abs(diff) < 0.002) {
            posRef.current = goalRef.current;
            goalRef.current = null;
          }
        } else if (!paused && !hoverPauseRef.current && now >= restUntilRef.current) {
          driftPhaseRef.current += dt / 6.5;
          if (driftPhaseRef.current >= 1) {
            driftPhaseRef.current = 0;
            goalRef.current = Math.round(posRef.current) + 1;
          }
        }
      }

      if (progressRingRef.current) {
        const circ = 144.5;
        progressRingRef.current.style.strokeDashoffset = String(circ * (1 - driftPhaseRef.current));
      }
      if (centerFillRef.current) {
        centerFillRef.current.style.transform = `scaleX(${Math.max(0.08, driftPhaseRef.current).toFixed(3)})`;
      }

      applyLayout();
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      io?.disconnect();
    };
  }, [paused, reducedMotion, reelViewerIndex, applyLayout]);

  const stepCarousel = (delta: number) => {
    const base = goalRef.current ?? Math.round(posRef.current);
    goalRef.current = base + delta;
    driftPhaseRef.current = 0;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      startPos: posRef.current,
      vel: 0,
      moved: false,
    };
    goalRef.current = null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dxTotal = e.clientX - dragRef.current.startX;
    if (Math.abs(dxTotal) > 8) dragRef.current.moved = true;
    dragRef.current.vel = e.clientX - dragRef.current.lastX;
    dragRef.current.lastX = e.clientX;
    const cardW = cardRefs.current[0]?.offsetWidth || 260;
    posRef.current = dragRef.current.startPos - dxTotal / (cardW * 1.1);
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const flick = Math.max(-2, Math.min(2, -dragRef.current.vel * 0.04));
    goalRef.current = Math.round(posRef.current + flick);
    restUntilRef.current = performance.now() + 2500;
  };

  return (
    <section
      ref={sectionRef}
      id="blogs"
      data-section-sleep="true"
      data-asleep="false"
      className="ktm-blogs"
      aria-label="Motorsport and verified KTM photography archives"
    >
      <div className="ktm-blogs-top">
        <div>
          <p className="ktm-blogs-eyebrow">06 · Motorsport & Verified Event Dispatches</p>
          <Headline text="Racing & heritage archive" className="ktm-blogs-title" />
          <Paragraph
            text="Six authenticated CC-licensed racing, enduro championship, and Mattighofen R&D photographs. Official KTM India ride calendars publish live on ktm.com/en-in."
            className="ktm-blogs-intro"
          />
        </div>

        <div className="ktm-blogs-controls">
          <Link href="/archives" className="ktm-blogs-proxp-link">
            All Editorial Archives →
          </Link>
          <a
            href={OFFICIAL_KTM_LINKS.proXp}
            target="_blank"
            rel="noopener noreferrer"
            className="ktm-blogs-proxp-link"
          >
            Official KTM Pro-XP ↗
          </a>

          <IconButton job="prev" label="Previous archive card" onClick={() => stepCarousel(-1)}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M11 4 6 9l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </IconButton>

          <div className="ktm-pause-wrap">
            <svg className="ktm-pause-ring" viewBox="0 0 52 52" aria-hidden="true">
              <circle cx="26" cy="26" r="23" fill="none" stroke="rgba(11,11,12,0.12)" strokeWidth="2.5" />
              <circle
                ref={progressRingRef}
                cx="26"
                cy="26"
                r="23"
                fill="none"
                stroke="#ff6600"
                strokeWidth="2.5"
                strokeDasharray="144.5"
                strokeDashoffset="144.5"
              />
            </svg>
            <IconButton
              job="pause"
              label={paused ? "Resume archive carousel" : "Pause archive carousel"}
              ariaPressed={paused}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M4 3l9 5-9 5V3z" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <rect x="4" y="3" width="3" height="10" />
                  <rect x="9" y="3" width="3" height="10" />
                </svg>
              )}
            </IconButton>
          </div>

          <IconButton job="next" label="Next archive card" onClick={() => stepCarousel(1)}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M7 4l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </IconButton>
        </div>
      </div>

      <div
        className="ktm-wheel-viewport"
        onMouseEnter={() => {
          hoverPauseRef.current = true;
        }}
        onMouseLeave={() => {
          hoverPauseRef.current = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {EDITORIAL_DISPATCHES.map((item, idx) => {
          const isCenter = idx === centerIndex;
          return (
            <button
              key={item.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              id={`reel-trigger-${item.id}`}
              type="button"
              className="ktm-reel-card"
              data-center={isCenter ? "true" : "false"}
              onClick={() => {
                if (dragRef.current.moved) return;
                openReelViewer(idx, `reel-trigger-${item.id}`);
              }}
            >
              <img
                src={item.src}
                alt={`${item.title} — ${item.photographer}`}
                className="ktm-reel-card-media"
              />
              <div className="ktm-reel-card-scrim" aria-hidden="true" />

              <div className="ktm-reel-card-top">
                <span className="ktm-reel-tag">{item.category}</span>
                <span className="ktm-reel-dur">{item.license}</span>
              </div>

              <div className="ktm-reel-card-bottom">
                <h3 className="ktm-reel-title">{item.title}</h3>
                <span className="ktm-reel-loc">
                  {item.photographer} · {item.location}
                </span>
                {isCenter && (
                  <div className="ktm-reel-center-bar" aria-hidden="true">
                    <div ref={centerFillRef} className="ktm-reel-center-fill" />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
