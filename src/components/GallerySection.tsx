"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EDITORIAL_DISPATCHES, OFFICIAL_KTM_LINKS } from "@/data/siteConfig";
import { SHOWROOM_BIKES, type BikeId } from "@/data/bikes";
import { scrollDirector } from "@/lib/scrollDirector";
import { openBikeWithSlats, setWebglUnavailable, useShowroomStore } from "@/state/showroomStore";
import {
  GALLERY_ROOMS,
  type GalleryEngine,
  type GalleryRoomId,
  type ProjectedGalleryPlinth,
} from "@/three/GalleryEngine";
import "./GallerySection.css";

gsap.registerPlugin(ScrollTrigger);

export function GallerySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GalleryEngine | null>(null);
  const plinthBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const reducedMotion = useShowroomStore((s) => s.reducedMotion);
  const configuratorOpen = useShowroomStore((s) => s.configuratorOpen);
  const webglUnavailable = useShowroomStore((s) => s.webglUnavailable);
  const [activeRoom, setActiveRoom] = useState<GalleryRoomId>("heritage");
  const [walkProgress, setWalkProgress] = useState(0);
  const [hasInitialized3D, setHasInitialized3D] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || hasInitialized3D) return;

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]?.isIntersecting) {
                setHasInitialized3D(true);
                io?.disconnect();
              }
            },
            { rootMargin: "45% 0px 45% 0px" }
          )
        : null;
    io?.observe(section);
    if (!io) setHasInitialized3D(true);
    return () => io?.disconnect();
  }, [hasInitialized3D]);

  useEffect(() => {
    if (!hasInitialized3D || webglUnavailable) return;
    const host = canvasHostRef.current;
    const section = sectionRef.current;
    if (!host || !section) return;

    let cancelled = false;
    let engine: GalleryEngine | null = null;
    let io: IntersectionObserver | null = null;
    let st: ScrollTrigger | null = null;
    let onResize: (() => void) | null = null;

    import("@/three/GalleryEngine").then(({ GalleryEngine: EngineCtor }) => {
      if (cancelled) return;
      engine = new EngineCtor(host, {
        reducedMotion,
        onRoomChange: (room) => setActiveRoom(room),
        onProgressChange: (p) => setWalkProgress(p),
        onPlinthUpdate: (plinths: ProjectedGalleryPlinth[]) => {
          for (const item of plinths) {
            const btn = plinthBtnRefs.current[item.bikeId];
            if (!btn) continue;
            btn.style.left = `${item.x.toFixed(1)}px`;
            btn.style.top = `${item.y.toFixed(1)}px`;
            btn.style.opacity = item.visible ? "1" : "0";
            btn.style.pointerEvents = item.visible ? "auto" : "none";
          }
        },
        onWebglError: () => setWebglUnavailable(true),
      });
      engineRef.current = engine;

      onResize = () => engine?.resize();
      window.addEventListener("resize", onResize, { passive: true });

      st = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          engine?.setProgress(self.progress);
        },
      });

      io =
        "IntersectionObserver" in window
          ? new IntersectionObserver(
              (entries) => {
                engine?.setActive(Boolean(entries[0]?.isIntersecting) && !configuratorOpen);
              },
              { rootMargin: "10% 0px 10% 0px" }
            )
          : null;
      io?.observe(section);
    });

    const onPageHide = () => {
      engine?.dispose();
      engineRef.current = null;
    };
    window.addEventListener("pagehide", onPageHide);

    return () => {
      cancelled = true;
      window.removeEventListener("pagehide", onPageHide);
      if (onResize) window.removeEventListener("resize", onResize);
      st?.kill();
      io?.disconnect();
      engine?.dispose();
      engineRef.current = null;
    };
  }, [hasInitialized3D, reducedMotion, webglUnavailable, configuratorOpen]);

  const jumpToRoom = (roomId: GalleryRoomId) => {
    const section = sectionRef.current;
    const room = GALLERY_ROOMS.find((r) => r.id === roomId);
    if (!section || !room) return;
    const scrollTarget =
      section.getBoundingClientRect().top +
      window.scrollY +
      (section.offsetHeight - window.innerHeight) * room.targetProgress;
    scrollDirector.scrollTo(scrollTarget, { duration: 1.4 });
  };

  const openBike = (bikeId: BikeId, triggerEl: HTMLElement) => {
    openBikeWithSlats(
      bikeId,
      () => scrollDirector.scrollTo("bikes", { immediate: true }),
      { triggerEl }
    );
  };

  const activeRoomSpec = GALLERY_ROOMS.find((r) => r.id === activeRoom) ?? GALLERY_ROOMS[0];

  return (
    <section
      ref={sectionRef}
      id="riders"
      data-section-sleep="true"
      data-asleep="false"
      className="ktm-gallery"
      aria-label="KTM Exhibition Pavilion featuring factory R&D and motorsport photography"
    >
      <div className="sr-only">
        <h2>KTM Matte-Obsidian Exhibition Pavilion</h2>
        <p>
          Walk through four exhibition chapters featuring VRTS-confirmed KTM AG studio cutouts and open-license motorsport photography.
        </p>
        <ul>
          {EDITORIAL_DISPATCHES.map((d) => (
            <li key={d.id}>
              {d.title} — {d.photographer} ({d.license})
            </li>
          ))}
        </ul>
      </div>

      <div className="ktm-gallery-sticky">
        <div ref={canvasHostRef} className="ktm-gallery-canvas" />

        {!webglUnavailable && (
          <div className="ktm-gallery-hud">
            <div className="ktm-gallery-top-bar">
              <div className="ktm-gallery-room-tag">
                <strong>{activeRoomSpec.label}</strong>
                <span> · {activeRoomSpec.subtitle}</span>
              </div>
              <a href="#types" className="ktm-gallery-skip">
                Skip Pavilion ↓
              </a>
            </div>

            {SHOWROOM_BIKES.filter((b) =>
              ["350-exc-f", "1290-super-adventure-s", "rc-390"].includes(b.id)
            ).map((bike) => (
              <button
                key={bike.id}
                ref={(el) => {
                  plinthBtnRefs.current[bike.id] = el;
                }}
                type="button"
                className="ktm-gallery-bike-btn"
                style={{ opacity: 0, pointerEvents: "none" }}
                onClick={(e) => openBike(bike.id, e.currentTarget)}
              >
                <span>{bike.shortName}</span>
                <span className="ktm-gallery-bike-btn-tag">Inspect Photo</span>
              </button>
            ))}

            <div className="ktm-gallery-trust-card" data-visible={activeRoom === "showroom" ? "true" : "false"}>
              <strong>VERIFIED PORTFOLIO & OFFICIAL LINKS</strong>
              <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--bone)", lineHeight: 1.45 }}>
                Authoritative test-ride scheduling, live state on-road prices, and dealer addresses route directly to{" "}
                <a
                  href={OFFICIAL_KTM_LINKS.home}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--orange)" }}
                >
                  ktm.com/en-in ↗
                </a>
                .
              </p>
            </div>
          </div>
        )}

        {webglUnavailable && (
          <div className="ktm-gallery-fallback">
            <h2>KTM Exhibition Photography Archives</h2>
            <p>WebGL unavailable — browse official KTM India models directly below.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {SHOWROOM_BIKES.map((bike) => (
                <button
                  key={bike.id}
                  type="button"
                  className="ktm-gallery-bike-btn"
                  style={{ position: "static", transform: "none" }}
                  onClick={(e) => openBike(bike.id, e.currentTarget)}
                >
                  <span>{bike.name}</span>
                  <span className="ktm-gallery-bike-btn-tag">Inspect</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <nav
          className="ktm-gallery-rooms"
          aria-label="Jump to pavilion room"
          onKeyDown={(e) => {
            if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
            e.preventDefault();
            const cur = GALLERY_ROOMS.findIndex((r) => r.id === activeRoom);
            const delta = e.key === "ArrowRight" ? 1 : -1;
            const nextIdx = (cur + delta + GALLERY_ROOMS.length) % GALLERY_ROOMS.length;
            jumpToRoom(GALLERY_ROOMS[nextIdx].id);
          }}
        >
          <span
            className="ktm-gallery-walk-line"
            aria-hidden="true"
            style={{ transform: `scaleX(${Math.max(0.06, walkProgress).toFixed(3)})` }}
          />
          {GALLERY_ROOMS.map((room) => (
            <button
              key={room.id}
              type="button"
              className="ktm-room-plate"
              data-active={activeRoom === room.id ? "true" : "false"}
              aria-current={activeRoom === room.id ? "true" : undefined}
              onClick={() => jumpToRoom(room.id)}
            >
              <span>{room.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
