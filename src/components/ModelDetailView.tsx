"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ASSETS_BY_ID } from "@/data/assetManifest";
import { BIKES_BY_ID, type KtmBike } from "@/data/bikes";
import { SITE_IDENTITY } from "@/data/siteConfig";
import { formatInr } from "@/lib/formatInr";
import {
  addToCart,
  openEnquiryModal,
  recordViewedBike,
  useShowroomStore,
} from "@/state/showroomStore";
import { Headline } from "@/components/text/Headline";
import { Odometer } from "@/components/text/Odometer";
import { Button } from "@/components/ui/Button";
import "./ModelDetailView.css";

export function ModelDetailView({ bike }: { bike: KtmBike }) {
  const cartItems = useShowroomStore((s) => s.cartItems);
  const recentBikeIds = useShowroomStore((s) => s.recentBikeIds);

  const [variantIdx, setVariantIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    recordViewedBike(bike.id);
  }, [bike.id]);

  const otherRecent = recentBikeIds
    .filter((id) => id !== bike.id && id in BIKES_BY_ID)
    .map((id) => BIKES_BY_ID[id]);

  const safeIdx = Math.min(variantIdx, bike.gallery.length - 1);
  const activeVariant = bike.gallery[safeIdx];
  const activeAsset = ASSETS_BY_ID[activeVariant.assetId];
  const isInCart = cartItems.some(
    (c) => c.bikeId === bike.id && c.variantId === activeVariant.id
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight" && bike.gallery.length > 1) {
        setVariantIdx((i) => (i + 1) % bike.gallery.length);
      }
      if (e.key === "ArrowLeft" && bike.gallery.length > 1) {
        setVariantIdx((i) => (i - 1 + bike.gallery.length) % bike.gallery.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, bike.gallery.length]);

  const compareSlug = bike.slug === "rc-390" ? "ktm-390-duke" : "rc-390";
  const compareLabel = bike.slug === "rc-390" ? "Compare with KTM 390 Duke" : "Compare with RC 390";

  return (
    <div className="page-shell ktm-detail-shell">
      <div className="page-inner">
        <nav className="ktm-detail-crumb" aria-label="Breadcrumb">
          <Link href="/">Showroom</Link>
          <span aria-hidden="true">/</span>
          <Link href="/models">Photographed Lineup</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{bike.name}</span>
        </nav>

        <section className="ktm-detail-hero">
          <div className="ktm-detail-stage-col">
            <div className="ktm-detail-stage-card">
              <div className="ktm-detail-stage-top">
                <span>
                  {bike.shortName} &bull; Verified Authentic Photo ({safeIdx + 1}/{bike.gallery.length})
                </span>
                <div className="ktm-detail-stage-tools">
                  <button
                    type="button"
                    className="ktm-detail-rotate-btn"
                    onClick={() => {
                      setZoomed((z) => !z);
                      setPan({ x: 50, y: 50 });
                    }}
                    aria-pressed={zoomed}
                  >
                    {zoomed ? "Reset Fit (1.0×)" : "Zoom Detail (1.35×)"}
                  </button>
                  <button
                    type="button"
                    className="ktm-detail-rotate-btn"
                    onClick={() => setLightboxOpen(true)}
                  >
                    Full View
                  </button>
                </div>
              </div>

              <div
                className={`ktm-detail-photo-stage ${activeVariant.isCutout ? "is-cutout" : "is-photo"} ${zoomed ? "is-zoomed" : ""}`}
                onPointerMove={(e) => {
                  if (!zoomed) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const nx = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
                  const ny = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
                  setPan({ x: nx, y: ny });
                }}
              >
                <img
                  src={activeVariant.src}
                  alt={activeAsset?.alt ?? `${bike.name} — ${activeVariant.label}`}
                  className="ktm-detail-main-img"
                  style={zoomed ? { transformOrigin: `${pan.x.toFixed(1)}% ${pan.y.toFixed(1)}%` } : undefined}
                />
                {bike.gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="ktm-detail-stage-arrow is-prev"
                      aria-label="Previous verified photograph"
                      onClick={() =>
                        setVariantIdx((i) => (i - 1 + bike.gallery.length) % bike.gallery.length)
                      }
                    >
                      &#8592;
                    </button>
                    <button
                      type="button"
                      className="ktm-detail-stage-arrow is-next"
                      aria-label="Next verified photograph"
                      onClick={() => setVariantIdx((i) => (i + 1) % bike.gallery.length)}
                    >
                      &#8594;
                    </button>
                  </>
                )}
              </div>

              <div className="ktm-detail-caption-bar">
                <p className="ktm-detail-caption-title">{activeVariant.caption}</p>
                {activeAsset && (
                  <p className="ktm-detail-caption-meta">
                    Generation depicted: {activeAsset.photographedGeneration} &middot; Credit:{" "}
                    {activeAsset.creditAuthor} ({activeAsset.license}) &middot;{" "}
                    <a
                      href={activeAsset.sourcePageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Media Source ↗
                    </a>
                  </p>
                )}
              </div>
            </div>

            {bike.gallery.length > 1 && (
              <div className="ktm-detail-thumbs" role="group" aria-label="Verified model angles">
                {bike.gallery.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`ktm-detail-thumb-btn ${idx === safeIdx ? "is-active" : ""}`}
                    onClick={() => {
                      setVariantIdx(idx);
                      setZoomed(false);
                    }}
                  >
                    <img src={item.src} alt="" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}

            <p className="ktm-detail-honest-note">{bike.photoTransparencyNote}</p>
          </div>

          <div className="ktm-detail-summary">
            <span className="ktm-detail-badge">{bike.indiaStatus}</span>
            <Headline as="h1" text={bike.name} className="ktm-detail-title" immediate />
            <p className="ktm-detail-tagline">{bike.summary}</p>

            <div className="ktm-detail-price-box">
              <div className="ktm-detail-price">
                <Odometer value={formatInr(bike.priceInr)} animateOnMount={false} />
              </div>
              <p>{bike.priceLabelNote}</p>
            </div>

            <div className="ktm-detail-controls">
              <div>
                <span className="ktm-detail-ctrl-label">
                  Authenticated Photographs ({bike.gallery.length})
                </span>
                <div className="ktm-detail-pills">
                  {bike.gallery.map((variant, idx) => (
                    <button
                      key={variant.id}
                      type="button"
                      className={`ktm-detail-pill ${idx === safeIdx ? "is-active" : ""}`}
                      onClick={() => {
                        setVariantIdx(idx);
                        setZoomed(false);
                      }}
                    >
                      <span style={{ backgroundColor: variant.swatchHex }} aria-hidden="true" />
                      {variant.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="ktm-detail-ctrl-label">
                  Published KTM India OEM Colourways (Verify on ktm.com)
                </span>
                <div className="ktm-detail-oem-colors">
                  {bike.publishedIndiaColourways.map((colorName) => (
                    <span key={colorName} className="ktm-detail-oem-chip">
                      {colorName}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="ktm-detail-actions">
              <Button
                label={savedFeedback || isInCart ? "Saved in Garage" : "Save to Garage"}
                variant="orange"
                onClick={() => {
                  addToCart(bike.id, activeVariant.id);
                  setSavedFeedback(true);
                  window.setTimeout(() => setSavedFeedback(false), 1800);
                }}
              />
              <Button
                label="Book Test Ride"
                variant="outline-dark"
                onClick={() =>
                  openEnquiryModal("test-ride", { bikeId: bike.id, variantId: activeVariant.id })
                }
              />
              {bike.showroomSlotIndex !== null && (
                <Button
                  label="Showroom View"
                  variant="outline-dark"
                  href={`/?bike=${bike.id}&view=${activeVariant.id}#bikes`}
                />
              )}
              <Button label="On-Road Guide" variant="outline-dark" href="/pricing" />
            </div>

            <div className="ktm-detail-secondary-links">
              <Link href={`/compare?left=${bike.slug}&right=${compareSlug}`}>{compareLabel} &rarr;</Link>
              <a href={bike.sourceUrl} target="_blank" rel="noopener noreferrer">
                Official {bike.sourceName} Source ↗
              </a>
              <Link href="/legal">Attribution &amp; Licenses</Link>
            </div>
          </div>
        </section>

        <section className="ktm-detail-specs-section" aria-label="Verified technical specifications">
          <div className="ktm-detail-section-head">
            <h2>Verified Technical Specifications</h2>
            <span>
              Updated {bike.verifiedDate} &bull; {bike.segment.toUpperCase()}
            </span>
          </div>

          <div className="ktm-detail-spec-groups">
            <article className="ktm-detail-spec-card">
              <h3>Engine &amp; Drivetrain</h3>
              <dl>
                <div>
                  <dt>Architecture</dt>
                  <dd>{bike.engine}</dd>
                </div>
                <div>
                  <dt>Displacement</dt>
                  <dd>{bike.displacementCc} cc</dd>
                </div>
                <div>
                  <dt>Max Power</dt>
                  <dd>{bike.power}</dd>
                </div>
                <div>
                  <dt>Max Torque</dt>
                  <dd>{bike.torque}</dd>
                </div>
                <div>
                  <dt>Transmission</dt>
                  <dd>{bike.transmission}</dd>
                </div>
              </dl>
            </article>

            <article className="ktm-detail-spec-card">
              <h3>Chassis &amp; Dimensions</h3>
              <dl>
                <div>
                  <dt>Kerb / Chassis Weight</dt>
                  <dd>{bike.weight}</dd>
                </div>
                <div>
                  <dt>Fuel Tank Capacity</dt>
                  <dd>{bike.fuelCapacity}</dd>
                </div>
                <div>
                  <dt>Seat Height</dt>
                  <dd>{bike.seatHeight}</dd>
                </div>
                <div>
                  <dt>Wheelbase</dt>
                  <dd>{bike.wheelbaseMm} mm</dd>
                </div>
                <div>
                  <dt>Suspension</dt>
                  <dd>{bike.suspension}</dd>
                </div>
              </dl>
            </article>

            <article className="ktm-detail-spec-card">
              <h3>Braking &amp; Electronics</h3>
              <dl>
                <div>
                  <dt>Braking Hardware</dt>
                  <dd>{bike.brakes}</dd>
                </div>
                <div>
                  <dt>Rider Aids</dt>
                  <dd>{bike.electronics}</dd>
                </div>
                <div>
                  <dt>Highlights</dt>
                  <dd>{bike.highlights.join(" • ")}</dd>
                </div>
                <div>
                  <dt>Verification Source</dt>
                  <dd>
                    <a href={bike.sourceUrl} target="_blank" rel="noopener noreferrer">
                      {bike.sourceName} ↗
                    </a>
                  </dd>
                </div>
              </dl>
            </article>
          </div>

          <p className="ktm-detail-disclaimer">{SITE_IDENTITY.pricingNotice}</p>

          {otherRecent.length > 0 && (
            <div className="ktm-detail-recent" aria-label="Recently inspected models">
              <span className="ktm-detail-ctrl-label">Recently Inspected</span>
              <div className="ktm-detail-pills">
                {otherRecent.map((rb) => (
                  <Link key={rb.slug} href={`/models/${rb.slug}`} className="ktm-detail-recent-link">
                    <span>{rb.shortName}</span>
                    <strong>{formatInr(rb.priceInr)}</strong>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {lightboxOpen && (
        <div
          className="ktm-detail-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${bike.name} high-resolution photograph`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <div className="ktm-detail-lightbox-inner">
            <button
              type="button"
              className="ktm-detail-lightbox-close"
              onClick={() => setLightboxOpen(false)}
            >
              Close &times;
            </button>
            <img src={activeVariant.src} alt={activeAsset?.alt ?? bike.name} />
            <p className="ktm-detail-lightbox-cap">
              {activeVariant.caption} — {activeAsset?.creditAuthor} ({activeAsset?.license})
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
