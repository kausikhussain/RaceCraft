"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BIKES_BY_ID,
  SHOWROOM_BIKES,
  SHOWROOM_LIGHTING_OPTIONS,
  type BikeId,
  type LightingId,
} from "@/data/bikes";
import { OFFICIAL_KTM_LINKS } from "@/data/siteConfig";
import { formatInr } from "@/lib/formatInr";
import { scrollDirector } from "@/lib/scrollDirector";
import {
  addToCart,
  closeBikeConfigurator,
  makeCartKey,
  openBikeConfiguratorDirect,
  openEnquiryModal,
  setCartOpen,
  setHoveredBikeId,
  setSelectedLighting,
  setSelectedVariant,
  setWebglUnavailable,
  useShowroomStore,
} from "@/state/showroomStore";
import type { ProjectedSlot, ShowroomEngine } from "@/three/ShowroomEngine";
import { Headline } from "@/components/text/Headline";
import { Odometer } from "@/components/text/Odometer";
import { Paragraph } from "@/components/text/Paragraph";
import { Button } from "@/components/ui/Button";
import "./ShowroomSection.css";

export function ShowroomSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ShowroomEngine | null>(null);
  const labelBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const configPanelRef = useRef<HTMLElement | null>(null);

  const preloaderDone = useShowroomStore((s) => s.preloaderDone);
  const configuratorOpen = useShowroomStore((s) => s.configuratorOpen);
  const selectedBikeId = useShowroomStore((s) => s.selectedBikeId);
  const selectedVariantId = useShowroomStore((s) => s.selectedVariantId);
  const selectedLighting = useShowroomStore((s) => s.selectedLighting);
  const hoveredBikeId = useShowroomStore((s) => s.hoveredBikeId);
  const cartItems = useShowroomStore((s) => s.cartItems);
  const reducedMotion = useShowroomStore((s) => s.reducedMotion);
  const webglUnavailable = useShowroomStore((s) => s.webglUnavailable);

  const preloaderDoneRef = useRef(preloaderDone);
  preloaderDoneRef.current = preloaderDone;
  const configuratorOpenRef = useRef(configuratorOpen);
  configuratorOpenRef.current = configuratorOpen;

  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const bikeParam = params.get("bike") as BikeId | null;
      const viewParam = params.get("view");
      const lightParam = params.get("lighting") as LightingId | null;

      if (bikeParam && bikeParam in BIKES_BY_ID) {
        const bike = BIKES_BY_ID[bikeParam];
        const validVariant = bike.gallery.some((g) => g.id === viewParam)
          ? viewParam!
          : bike.defaultVariantId;
        const validLight = SHOWROOM_LIGHTING_OPTIONS.some((l) => l.id === lightParam)
          ? lightParam!
          : "studio";
        openBikeConfiguratorDirect(bikeParam, {
          variantId: validVariant,
          lighting: validLight,
          pushHistory: false,
        });
      } else {
        closeBikeConfigurator({ skipHistory: true });
      }
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  useEffect(() => {
    if (configPanelRef.current) {
      configPanelRef.current.inert = !configuratorOpen;
    }
  }, [configuratorOpen]);

  useEffect(() => {
    let disposed = false;
    let io: IntersectionObserver | null = null;
    let sleepObserver: IntersectionObserver | null = null;

    const mountEngine = async () => {
      if (!canvasHostRef.current || engineRef.current) return;
      const { ShowroomEngine: EngineClass } = await import("@/three/ShowroomEngine");
      if (disposed || !canvasHostRef.current) return;

      const lastProjected = new Map<string, { x: number; y: number; visible: boolean }>();
      const engine = new EngineClass(canvasHostRef.current, {
        reducedMotion,
        onProjectedSlots: (slots: ProjectedSlot[]) => {
          if (configuratorOpenRef.current) return;
          const isMobileDock = window.innerWidth < 768;
          for (const slot of slots) {
            const btn = labelBtnRefs.current[slot.bikeId];
            if (!btn) continue;
            if (isMobileDock) {
              if (btn.style.transform || btn.style.opacity || btn.style.pointerEvents) {
                btn.style.transform = "";
                btn.style.opacity = "";
                btn.style.pointerEvents = "";
                lastProjected.delete(slot.bikeId);
              }
              continue;
            }
            const rx = Math.round(slot.x * 10) / 10;
            const ry = Math.round(slot.y * 10) / 10;
            const prev = lastProjected.get(slot.bikeId);
            if (
              prev &&
              prev.visible === slot.visible &&
              Math.abs(prev.x - rx) < 0.4 &&
              Math.abs(prev.y - ry) < 0.4
            ) {
              continue;
            }
            lastProjected.set(slot.bikeId, { x: rx, y: ry, visible: slot.visible });
            btn.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, 0)`;
            btn.style.opacity = slot.visible ? "1" : "0";
            btn.style.pointerEvents = slot.visible ? "auto" : "none";
          }
        },
        onWebglError: () => setWebglUnavailable(true),
      });

      engineRef.current = engine;
      if (preloaderDoneRef.current) engine.triggerArrival();

      if (sectionRef.current && "IntersectionObserver" in window) {
        io = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting && preloaderDoneRef.current) {
                engine.triggerArrival();
              }
            }
          },
          { threshold: 0.14 }
        );
        io.observe(sectionRef.current);

        sleepObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              engine.setAsleep(!entry.isIntersecting);
            }
          },
          { rootMargin: "15% 0px 15% 0px", threshold: 0 }
        );
        sleepObserver.observe(sectionRef.current);
      } else {
        engine.triggerArrival();
      }
    };

    mountEngine();

    const onPageHide = () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
    window.addEventListener("pagehide", onPageHide);

    return () => {
      disposed = true;
      window.removeEventListener("pagehide", onPageHide);
      io?.disconnect();
      sleepObserver?.disconnect();
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (preloaderDone) engineRef.current?.triggerArrival();
  }, [preloaderDone]);

  useEffect(() => {
    engineRef.current?.setHoveredBike(hoveredBikeId);
  }, [hoveredBikeId]);

  useEffect(() => {
    engineRef.current?.setConfiguratorState({
      open: configuratorOpen,
      bikeId: selectedBikeId,
      variantId: selectedVariantId,
      lighting: selectedLighting,
    });

    if (configuratorOpen) {
      scrollDirector.lockScroll("configurator");
      requestAnimationFrame(() => {
        configPanelRef.current?.querySelector<HTMLButtonElement>("[data-variant-btn='true']")?.focus({ preventScroll: true });
      });
    } else {
      scrollDirector.unlockScroll("configurator");
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && configuratorOpen) closeBikeConfigurator();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      scrollDirector.unlockScroll("configurator");
    };
  }, [configuratorOpen, selectedBikeId, selectedVariantId, selectedLighting]);

  const activeBike = BIKES_BY_ID[selectedBikeId] ?? SHOWROOM_BIKES[0];
  const activeVariant =
    activeBike.gallery.find((g) => g.id === selectedVariantId) ?? activeBike.gallery[0];
  const isAlreadyInCart = cartItems.some((c) => c.key === makeCartKey(activeBike.id, activeVariant.id));
  const [addFeedback, setAddFeedback] = useState<string | null>(null);

  const handleAddToCart = () => {
    const added = addToCart(activeBike.id, activeVariant.id);
    setAddFeedback(
      added ? `${activeBike.shortName} (${activeVariant.label}) saved to garage` : "Selection already saved in garage"
    );
    window.setTimeout(() => setAddFeedback(null), 2600);
  };

  return (
    <section
      ref={sectionRef}
      id="bikes"
      className="ktm-showroom-section"
      data-section-sleep="true"
      data-config-open={configuratorOpen ? "true" : "false"}
      aria-label="Choose your KTM architectural photographic showroom"
    >
      <div className="ktm-showroom-canvas-host" ref={canvasHostRef} />

      <div className="ktm-showroom-header" aria-hidden={configuratorOpen}>
        <div className="ktm-showroom-title-row">
          <div>
            <p className="ktm-showroom-eyebrow">02 · Architectural Photographic Exhibition</p>
            <Headline as="h2" text="CHOOSE YOUR KTM" className="ktm-showroom-title" />
          </div>
          <Link href="/models" className="ktm-showroom-all-link">
            Explore photographed lineup →
          </Link>
        </div>
        <Paragraph
          text="Inspect five flagship motorcycles on steel architectural plinths—backed exclusively by real manufacturer studio cutouts and verified field photographs."
          className="ktm-showroom-subtitle"
        />
      </div>

      {!configuratorOpen && !webglUnavailable && (
        <div className="ktm-showroom-labels-layer">
          {SHOWROOM_BIKES.map((bike) => (
            <button
              key={bike.id}
              ref={(el) => {
                labelBtnRefs.current[bike.id] = el;
              }}
              type="button"
              className="ktm-showroom-bike-btn"
              data-hovered={hoveredBikeId === bike.id ? "true" : "false"}
              data-dimmed={hoveredBikeId !== null && hoveredBikeId !== bike.id ? "true" : "false"}
              onMouseEnter={() => setHoveredBikeId(bike.id)}
              onMouseLeave={() => setHoveredBikeId(null)}
              onFocus={() => setHoveredBikeId(bike.id)}
              onBlur={() => setHoveredBikeId(null)}
              onClick={(e) => openBikeConfiguratorDirect(bike.id, { triggerEl: e.currentTarget })}
            >
              <span className="ktm-bike-btn-name">{bike.shortName}</span>
              <span className="ktm-bike-btn-price">{formatInr(bike.priceInr)}</span>
              <span className="ktm-bike-btn-bar" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      {webglUnavailable && !configuratorOpen && (
        <div className="ktm-showroom-fallback">
          {SHOWROOM_BIKES.map((bike) => (
            <button
              key={bike.id}
              type="button"
              className="ktm-fallback-bike-card"
              onClick={(e) => openBikeConfiguratorDirect(bike.id, { triggerEl: e.currentTarget })}
            >
              <img
                src={bike.gallery[0].src}
                alt={bike.name}
                style={{ width: "100%", aspectRatio: "16 / 10", objectFit: bike.gallery[0].isCutout ? "contain" : "cover", borderRadius: 10 }}
              />
              <strong>{bike.name}</strong>
              <span className="ktm-fallback-price">{formatInr(bike.priceInr)}</span>
              <span className="ktm-fallback-tag">{bike.indiaStatus}</span>
            </button>
          ))}
        </div>
      )}

      {configuratorOpen && (
        <>
          <div className="ktm-config-stage-bar">
            <span className="asset-disclosure">Drag to tilt · Scroll wheel to zoom</span>
            <button
              type="button"
              className="ktm-rotate-btn"
              onClick={() => engineRef.current?.resetOrbit()}
            >
              Reset View
            </button>
          </div>

          <aside
            ref={configPanelRef}
            className="ktm-config-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeBike.name} product inspector`}
          >
            <div className="ktm-config-top">
              <div>
                <span className="ktm-config-status">{activeBike.indiaStatus}</span>
                <h2 className="ktm-config-name">{activeBike.name}</h2>
              </div>
              <button
                type="button"
                className="ktm-config-close"
                onClick={() => closeBikeConfigurator()}
              >
                Back to showroom ✕
              </button>
            </div>

            <div className="ktm-config-price-block">
              <div className="ktm-config-price">
                <Odometer value={formatInr(activeBike.priceInr)} animateOnMount={false} />
              </div>
              <p className="ktm-config-price-note">{activeBike.priceLabelNote}</p>
            </div>

            <div className="ktm-config-group">
              <span className="ktm-config-label">
                Verified Gallery · <strong>{activeVariant.label}</strong>
              </span>
              <div className="ktm-config-swatches" role="radiogroup" aria-label="Verified model photographs">
                {activeBike.gallery.map((variant, idx) => {
                  const active = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      aria-label={variant.label}
                      data-variant-btn={idx === 0 ? "true" : undefined}
                      className={`ktm-swatch-btn ${active ? "is-active" : ""}`}
                      onClick={() => setSelectedVariant(variant.id)}
                    >
                      <span className="ktm-swatch-chip" style={{ backgroundColor: variant.swatchHex }} />
                      <span className="ktm-swatch-name">{variant.label}</span>
                    </button>
                  );
                })}
              </div>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--bone)", lineHeight: 1.45 }}>
                {activeVariant.caption}
              </p>
            </div>

            <div className="ktm-config-group">
              <span className="ktm-config-label">Exhibition Ambient Lighting</span>
              <div
                className="ktm-config-lights"
                style={{ gridTemplateColumns: "repeat(2, 1fr)" }}
                role="radiogroup"
                aria-label="Showroom lighting environment"
              >
                {SHOWROOM_LIGHTING_OPTIONS.map((look) => {
                  const active = selectedLighting === look.id;
                  return (
                    <button
                      key={look.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`ktm-light-btn ${active ? "is-active" : ""}`}
                      onClick={() => setSelectedLighting(look.id)}
                    >
                      {look.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="ktm-config-group">
              <span className="ktm-config-label">Published India Colours (No Fake Shader Recoloring)</span>
              <p style={{ margin: 0, fontSize: 12, color: "var(--steel)", lineHeight: 1.45 }}>
                {activeBike.publishedIndiaColourways.join(" · ")}.{" "}
                <a
                  href={OFFICIAL_KTM_LINKS.models}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--orange)" }}
                >
                  Check live OEM palette ↗
                </a>
              </p>
            </div>

            <dl className="ktm-config-specs">
              {activeBike.specRows.map((row) => (
                <div key={row.label} className="ktm-config-spec-row">
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>

            <div className="ktm-config-actions">
              {isAlreadyInCart ? (
                <Button label="Open Saved Garage" variant="orange" onClick={() => setCartOpen(true)} />
              ) : (
                <Button label="Save to Garage" variant="orange" onClick={handleAddToCart} />
              )}
              <Button
                label="Request Test Ride / Quote"
                variant="dark"
                onClick={() =>
                  openEnquiryModal("test-ride", { bikeId: activeBike.id, variantId: activeVariant.id })
                }
              />
            </div>

            <div className="ktm-config-links">
              <Link href={`/models/${activeBike.slug}`} onClick={() => closeBikeConfigurator()}>
                Full Specs & Photo Dossier →
              </Link>
              <Link href={`/compare?left=${activeBike.slug}`} onClick={() => closeBikeConfigurator()}>
                Compare Model
              </Link>
            </div>

            {addFeedback && (
              <p className="ktm-config-feedback" role="status">
                {addFeedback}
              </p>
            )}
          </aside>
        </>
      )}
    </section>
  );
}
