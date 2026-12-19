"use client";

import React, { useEffect, useRef, useState } from "react";
import { BIKES_BY_ID } from "@/data/bikes";
import { EDITORIAL_DISPATCHES, OFFICIAL_KTM_LINKS } from "@/data/siteConfig";
import { formatInr } from "@/lib/formatInr";
import { scrollDirector } from "@/lib/scrollDirector";
import { closeReelViewer, openBikeWithSlats, openReelViewer, useShowroomStore } from "@/state/showroomStore";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import "./ReelViewer.css";

export function ReelViewer() {
  const viewerIndex = useShowroomStore((s) => s.reelViewerIndex);
  const triggerId = useShowroomStore((s) => s.reelTriggerId);
  const closeBtnRef = useRef<HTMLDivElement | null>(null);
  const [pullY, setPullY] = useState(0);
  const gestureRef = useRef({ active: false, startX: 0, startY: 0, moved: false });

  const count = EDITORIAL_DISPATCHES.length;
  const activeIdx = viewerIndex !== null ? ((viewerIndex % count) + count) % count : null;

  useEffect(() => {
    if (activeIdx === null) return;
    setPullY(0);
    scrollDirector.lockScroll("reel-viewer");
    requestAnimationFrame(() => {
      closeBtnRef.current?.querySelector("button")?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeReelViewer();
      } else if (e.key === "ArrowRight") {
        openReelViewer((activeIdx + 1) % count, triggerId ?? undefined);
      } else if (e.key === "ArrowLeft") {
        openReelViewer((activeIdx - 1 + count) % count, triggerId ?? undefined);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      scrollDirector.unlockScroll("reel-viewer");
    };
  }, [activeIdx, count, triggerId]);

  if (activeIdx === null) return null;

  const item = EDITORIAL_DISPATCHES[activeIdx];
  const prevIdx = (activeIdx - 1 + count) % count;
  const nextIdx = (activeIdx + 1) % count;
  const bike = BIKES_BY_ID[item.bikeId];

  const onFramePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    gestureRef.current = { active: true, startX: e.clientX, startY: e.clientY, moved: false };
  };

  const onFramePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!gestureRef.current.active) return;
    const dx = e.clientX - gestureRef.current.startX;
    const dy = e.clientY - gestureRef.current.startY;
    if (Math.hypot(dx, dy) > 10) gestureRef.current.moved = true;
    if (dy > 0 && Math.abs(dy) > Math.abs(dx)) setPullY(dy);
  };

  const onFramePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!gestureRef.current.active) return;
    gestureRef.current.active = false;
    const dx = e.clientX - gestureRef.current.startX;
    const dy = e.clientY - gestureRef.current.startY;
    if (dy > 110 && Math.abs(dy) > Math.abs(dx)) {
      closeReelViewer();
      return;
    }
    setPullY(0);
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      openReelViewer(dx < 0 ? nextIdx : prevIdx, triggerId ?? undefined);
    }
  };

  return (
    <div className="ktm-reel-viewer" role="dialog" aria-modal="true" aria-label={`Archive lightbox: ${item.title}`}>
      <div className="ktm-reel-viewer-stage">
        <button
          type="button"
          className="ktm-reel-side-preview"
          aria-label={`Previous archive: ${EDITORIAL_DISPATCHES[prevIdx].title}`}
          onClick={() => openReelViewer(prevIdx, triggerId ?? undefined)}
        >
          <span style={{ fontSize: 11, color: "var(--orange)", fontWeight: 700 }}>PREVIOUS</span>
          <strong>{EDITORIAL_DISPATCHES[prevIdx].title}</strong>
        </button>

        <div
          className="ktm-reel-phone-frame"
          style={{
            transform: pullY > 0 ? `translateY(${pullY}px) scale(${Math.max(0.84, 1 - pullY / 900)})` : undefined,
          }}
          onPointerDown={onFramePointerDown}
          onPointerMove={onFramePointerMove}
          onPointerUp={onFramePointerUp}
          onPointerCancel={onFramePointerUp}
        >
          <img
            src={item.src}
            alt={`${item.title} — ${item.photographer}`}
            className="ktm-reel-viewer-media"
            style={{ objectFit: "cover", background: "#0b0b0c" }}
          />
          <div className="ktm-reel-viewer-scrim" aria-hidden="true" />

          <div className="ktm-reel-viewer-header">
            <div className="ktm-reel-segments" aria-hidden="true">
              {EDITORIAL_DISPATCHES.map((entry, idx) => (
                <div key={entry.id} className="ktm-reel-seg">
                  <div className="ktm-reel-seg-fill" style={{ width: idx === activeIdx ? "100%" : idx < activeIdx ? "100%" : "0%" }} />
                </div>
              ))}
            </div>

            <div className="ktm-reel-viewer-bar">
              <div className="ktm-reel-brand">
                <span className="ktm-reel-kb">KB</span>
                <div>
                  <strong style={{ display: "block", fontSize: 14 }}>{item.eventLabel}</strong>
                  <span style={{ fontSize: 12, color: "var(--bone)" }}>
                    {item.photographer} · {item.license}
                  </span>
                </div>
              </div>

              <div className="ktm-reel-viewer-btns" ref={closeBtnRef}>
                <IconButton job="close" tone="dark" label="Close archive viewer" onClick={() => closeReelViewer()}>
                  ✕
                </IconButton>
              </div>
            </div>
          </div>

          <div className="ktm-reel-viewer-bottom">
            <h2 className="ktm-reel-viewer-title">{item.title}</h2>
            <p className="ktm-reel-viewer-story">{item.summary}</p>
            <p style={{ margin: "0 0 10px", fontSize: 12, color: "var(--steel)" }}>
              Source:{" "}
              <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--orange)" }}>
                Wikimedia Commons Record ↗
              </a>{" "}
              ·{" "}
              <a href={OFFICIAL_KTM_LINKS.proXp} target="_blank" rel="noopener noreferrer" style={{ color: "var(--bone)" }}>
                KTM Pro-XP Live Calendar ↗
              </a>
            </p>

            <div className="ktm-reel-bike-card">
              <div>
                <span className="ktm-reel-match">{item.bikeMatchNote}</span>
                <span className="ktm-reel-bike-name">{bike.name}</span>
                <span className="ktm-reel-bike-price">
                  {formatInr(bike.priceInr)} (Ex-showroom ref)
                </span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <Button
                  label="Read Article →"
                  variant="orange"
                  href={`/archives/${item.slug}`}
                  onClick={() => closeReelViewer()}
                />
                <Button
                  label="Inspect Bike"
                  variant="outline-dark"
                  onClick={() => {
                    closeReelViewer();
                    openBikeWithSlats(bike.id, () => scrollDirector.scrollTo("bikes", { immediate: true }), {});
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="ktm-reel-side-preview"
          aria-label={`Next archive: ${EDITORIAL_DISPATCHES[nextIdx].title}`}
          onClick={() => openReelViewer(nextIdx, triggerId ?? undefined)}
        >
          <span style={{ fontSize: 11, color: "var(--orange)", fontWeight: 700 }}>NEXT</span>
          <strong>{EDITORIAL_DISPATCHES[nextIdx].title}</strong>
        </button>
      </div>
    </div>
  );
}
