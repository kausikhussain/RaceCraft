"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ASSET_PATHS } from "@/lib/assets";
import { HERO_BEATS, HERO_HIGHLIGHTS, SITE_IDENTITY } from "@/data/siteConfig";
import { scrollDirector } from "@/lib/scrollDirector";
import { useShowroomStore } from "@/state/showroomStore";
import { Headline } from "@/components/text/Headline";
import { Odometer } from "@/components/text/Odometer";
import { Paragraph } from "@/components/text/Paragraph";
import { Button } from "@/components/ui/Button";
import "./HeroSection.css";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const trackRef = useRef<HTMLElement | null>(null);
  const exteriorImgRef = useRef<HTMLImageElement | null>(null);
  const interiorImgRef = useRef<HTMLImageElement | null>(null);
  const tunnelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const reducedMotion = useShowroomStore((s) => s.reducedMotion);
  const [beatIdx, setBeatIdx] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const applyWalkProgress = (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));

      // Optical showroom approach: Exterior zoom (0..0.62) -> Interior showroom reveal (0.45..1.0)
      if (exteriorImgRef.current) {
        const extScale = 1 + clamped * 0.44;
        const extOpacity = clamped < 0.46 ? 1 : Math.max(0, 1 - (clamped - 0.46) / 0.24);
        exteriorImgRef.current.style.transform = `scale3d(${extScale.toFixed(4)}, ${extScale.toFixed(4)}, 1)`;
        exteriorImgRef.current.style.opacity = extOpacity.toFixed(3);
      }

      if (interiorImgRef.current) {
        const intScale = 0.94 + clamped * 0.14;
        const intOpacity = clamped < 0.4 ? 0 : Math.min(1, (clamped - 0.4) / 0.26);
        interiorImgRef.current.style.transform = `scale3d(${intScale.toFixed(4)}, ${intScale.toFixed(4)}, 1)`;
        interiorImgRef.current.style.opacity = intOpacity.toFixed(3);
      }

      // Perspective portal frames gliding outward along visitor trajectory
      tunnelRefs.current.forEach((ring, idx) => {
        if (!ring) return;
        const phase = (clamped * 2.2 + idx * 0.16) % 1;
        const scale = 0.52 + Math.pow(phase, 1.35) * 1.45;
        const alpha = Math.sin(phase * Math.PI) * 0.55;
        ring.style.transform = `translate3d(-50%, -50%, 0) scale(${scale.toFixed(3)})`;
        ring.style.opacity = alpha.toFixed(3);
      });

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, clamped).toFixed(3)})`;
      }

      let found = 0;
      for (let i = 0; i < HERO_BEATS.length; i++) {
        if (clamped >= HERO_BEATS[i].start) found = i;
      }
      setBeatIdx((prev) => (prev === found ? prev : found));
    };

    applyWalkProgress(reducedMotion ? 0.85 : 0);
    if (reducedMotion) return;

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => applyWalkProgress(self.progress),
    });

    return () => trigger.kill();
  }, [reducedMotion]);

  const activeBeat = HERO_BEATS[beatIdx] ?? HERO_BEATS[0];

  return (
    <section
      ref={trackRef}
      id="home"
      className="ktm-hero-track"
      data-section-sleep="true"
      aria-label="KTM Bikeville showroom walk-in hero"
    >
      <div className="ktm-hero-sticky">
        <div className="ktm-hero-media">
          <img
            ref={exteriorImgRef}
            src={ASSET_PATHS.heroFacade}
            alt="KTM Bikeville Bengaluru exterior at dusk with illuminated KTM sign and wet asphalt"
            className="ktm-hero-img is-exterior"
            fetchPriority="high"
            loading="eager"
          />
          <img
            ref={interiorImgRef}
            src={ASSET_PATHS.showroomFloor}
            alt="Inside KTM Bikeville Bengaluru illuminated architectural showroom floor"
            className="ktm-hero-img is-interior"
            loading="eager"
          />

          <div className="ktm-hero-tunnel" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                ref={(el) => {
                  tunnelRefs.current[idx] = el;
                }}
                className="ktm-hero-tunnel-ring"
              />
            ))}
          </div>

          <div className="ktm-hero-scrim" aria-hidden="true" />
        </div>

        <div className="ktm-hero-content">
          <div className="ktm-hero-eyebrow-row">
            <span className="ktm-hero-kicker">{activeBeat.eyebrow}</span>
            <span className="asset-disclosure">{SITE_IDENTITY.city}</span>
          </div>

          <div key={beatIdx} data-cue-host="true" data-cue-active="true" className="ktm-hero-beat">
            <Headline
              as="h1"
              text={activeBeat.title}
              className="ktm-hero-title"
              sweepOnReveal
              immediate={beatIdx === 0}
            />
            <Paragraph text={activeBeat.body} className="ktm-hero-body" immediate={beatIdx === 0} />
          </div>

          <div className="ktm-hero-actions">
            <Button
              label="Enter Showroom Floor"
              variant="orange"
              halo
              onClick={() => scrollDirector.scrollTo("bikes")}
            />
            <Button label="Browse KTM Lineup" variant="outline-dark" href="/models" />
          </div>

          <div className="ktm-hero-footer-bar">
            <dl className="ktm-hero-stats">
              {HERO_HIGHLIGHTS.map((stat) => (
                <div key={stat.label} className="ktm-hero-stat">
                  <dt>{stat.label}</dt>
                  <dd>
                    <Odometer value={String(stat.value)} />
                    <span>{stat.suffix}</span>
                  </dd>
                </div>
              ))}
            </dl>

            <div className="ktm-hero-walk-progress">
              <span>Showroom walk-in ({Math.round(((beatIdx + 1) / HERO_BEATS.length) * 100)}%)</span>
              <div className="ktm-hero-walk-track" aria-hidden="true">
                <div ref={progressBarRef} className="ktm-hero-walk-fill" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
