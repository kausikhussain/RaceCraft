"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ASSETS_BY_ID } from "@/data/assetManifest";
import {
  ADDITIONAL_KTM_INDIA_SPECS,
  BIKES_BY_ID,
  KTM_INDIA_CATALOG,
  type IndiaAvailabilityStatus,
  type KtmBike,
  type SegmentId,
} from "@/data/bikes";
import { SITE_IDENTITY } from "@/data/siteConfig";
import { formatInr } from "@/lib/formatInr";
import { addToCart, toggleCompareSlug, useShowroomStore } from "@/state/showroomStore";
import { Headline } from "@/components/text/Headline";
import { Button } from "@/components/ui/Button";
import "./CatalogBrowser.css";

const SEGMENTS: readonly { id: SegmentId | "all"; label: string; count: number }[] = [
  { id: "all", label: "All Photographed", count: KTM_INDIA_CATALOG.length },
  {
    id: "naked",
    label: "Naked (Duke)",
    count: KTM_INDIA_CATALOG.filter((b) => b.segment === "naked").length,
  },
  {
    id: "supersport",
    label: "Supersport (RC)",
    count: KTM_INDIA_CATALOG.filter((b) => b.segment === "supersport").length,
  },
  {
    id: "adventure",
    label: "Adventure",
    count: KTM_INDIA_CATALOG.filter((b) => b.segment === "adventure").length,
  },
  {
    id: "enduro",
    label: "Enduro",
    count: KTM_INDIA_CATALOG.filter((b) => b.segment === "enduro").length,
  },
];

type SortKey = "price-asc" | "price-desc" | "power-desc" | "cc-desc";

export function CatalogBrowser() {
  const cartItems = useShowroomStore((s) => s.cartItems);
  const recentBikeIds = useShowroomStore((s) => s.recentBikeIds);
  const compareIds = useShowroomStore((s) => s.compareSlugs);
  const [segment, setSegment] = useState<SegmentId | "all">("all");
  const [availability, setAvailability] = useState<IndiaAvailabilityStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("price-asc");

  const recentBikes = recentBikeIds.map((id) => BIKES_BY_ID[id]).filter(Boolean);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = KTM_INDIA_CATALOG.filter((b) => {
      if (segment !== "all" && b.segment !== segment) return false;
      if (availability !== "all" && b.indiaStatus !== availability) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.engine.toLowerCase().includes(q) ||
        b.segment.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.priceInr - b.priceInr;
      if (sortBy === "price-desc") return b.priceInr - a.priceInr;
      if (sortBy === "power-desc") return (b.powerPs ?? 0) - (a.powerPs ?? 0);
      return b.displacementCc - a.displacementCc;
    });
  }, [segment, availability, query, sortBy]);

  const compareHref =
    compareIds.length >= 2
      ? `/compare?left=${compareIds[0]}&right=${compareIds[1]}${compareIds[2] ? `&third=${compareIds[2]}` : ""}`
      : "/compare";

  return (
    <div className="page-shell ktm-cat-shell">
      <div className="page-inner">
        <header className="ktm-cat-header">
          <div>
            <p className="ktm-cat-eyebrow">Verified Photographic Lineup &middot; India &amp; CBU Imports</p>
            <Headline as="h1" text="KTM INDIA MOTORCYCLES" className="ktm-cat-title" immediate />
            <p className="ktm-cat-lead">
              {KTM_INDIA_CATALOG.length} uniquely photographed models verified against 2026-12-18 KTM India ex-showroom data, separating domestic retail machines from CBU flagships and competition hardware.
            </p>
          </div>
          <div className="ktm-cat-header-actions">
            <Button label="Ex-Showroom Price Guide" variant="outline-dark" href="/pricing" />
            <Button
              label={`Compare (${compareIds.length})`}
              variant="orange"
              href={compareHref}
            />
          </div>
        </header>

        <section className="ktm-cat-toolbar" aria-label="Filter and sort KTM models">
          <div className="ktm-cat-segments" role="group" aria-label="Segment filter">
            {SEGMENTS.map((seg) => (
              <button
                key={seg.id}
                type="button"
                className={`ktm-cat-seg-btn ${segment === seg.id ? "is-active" : ""}`}
                onClick={() => setSegment(seg.id)}
              >
                {seg.label} ({seg.count})
              </button>
            ))}
          </div>

          <div className="ktm-cat-inputs">
            <label className="ktm-cat-search">
              <span className="sr-only">Search motorcycle by name or engine</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search model, cc, engine (e.g. LC4c, 390, RC)..."
              />
            </label>

            <label>
              <span className="sr-only">Filter by India availability status</span>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value as IndiaAvailabilityStatus | "all")}
              >
                <option value="all">All Availability Tiers</option>
                <option value="Active India Retail">Active India Retail</option>
                <option value="Limited Import (CBU)">Limited Import (CBU)</option>
                <option value="Competition / Track & Trail Import">Competition / Trail Import</option>
              </select>
            </label>

            <label>
              <span className="sr-only">Sort motorcycles</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)}>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="power-desc">Power: Highest First</option>
                <option value="cc-desc">Displacement: Highest First</option>
              </select>
            </label>
          </div>
        </section>

        {recentBikes.length > 0 && (
          <div className="ktm-cat-recent-bar" aria-label="Recently inspected motorcycles">
            <span className="ktm-cat-recent-label">Recently Inspected:</span>
            <div className="ktm-cat-recent-chips">
              {recentBikes.map((rb) => (
                <Link key={rb.slug} href={`/models/${rb.slug}`} className="ktm-cat-recent-chip">
                  <span>{rb.shortName}</span>
                  <strong>{formatInr(rb.priceInr)}</strong>
                </Link>
              ))}
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="ktm-cat-empty">
            <p>No KTM models matched &ldquo;{query}&rdquo; with your current filters.</p>
            <Button
              label="Reset filters"
              variant="orange"
              onClick={() => {
                setSegment("all");
                setAvailability("all");
                setQuery("");
              }}
            />
          </div>
        ) : (
          <section className="ktm-cat-grid" aria-label="Photographed KTM India motorcycles">
            {filtered.map((bike) => (
              <ModelCard
                key={bike.slug}
                bike={bike}
                inCart={cartItems.some((c) => c.bikeId === bike.id)}
                inCompare={compareIds.includes(bike.slug)}
                onToggleCompare={() => toggleCompareSlug(bike.slug)}
              />
            ))}
          </section>
        )}

        <section className="ktm-cat-ref-section" aria-label="Specification reference directory">
          <div className="ktm-cat-ref-head">
            <div>
              <p className="ktm-cat-eyebrow">Transparent Coverage Disclosure</p>
              <h2 className="ktm-cat-ref-title">
                Additional Active KTM India Models &mdash; Spec Reference Only ({ADDITIONAL_KTM_INDIA_SPECS.length})
              </h2>
              <p className="ktm-cat-ref-copy">
                These published India retail models do not yet have unique openly-licensed model-specific photographs in the local media bundle. Rather than recycling another motorcycle&apos;s photograph under the wrong badge, they are documented here with direct links to KTM India&apos;s official model pages.
              </p>
            </div>
          </div>

          <div className="ktm-cat-ref-table-wrap">
            <table className="ktm-cat-ref-table">
              <thead>
                <tr>
                  <th scope="col">Model Name</th>
                  <th scope="col">Segment &amp; Status</th>
                  <th scope="col">Engine &amp; Output</th>
                  <th scope="col">Ex-Showroom Ref</th>
                  <th scope="col">Official KTM Portal</th>
                </tr>
              </thead>
              <tbody>
                {ADDITIONAL_KTM_INDIA_SPECS.map((ref) => (
                  <tr key={ref.name}>
                    <th scope="row">{ref.name}</th>
                    <td>{ref.segment}</td>
                    <td>{ref.engine}</td>
                    <td className="ktm-cat-ref-price">{formatInr(ref.referencePriceInr)}</td>
                    <td>
                      <a
                        href={ref.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ktm-cat-ref-link"
                      >
                        ktm.com/en-in ↗
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ktm-cat-disclaimer">{SITE_IDENTITY.pricingNotice}</p>
        </section>
      </div>
    </div>
  );
}

function ModelCard({
  bike,
  inCart,
  inCompare,
  onToggleCompare,
}: {
  bike: KtmBike;
  inCart: boolean;
  inCompare: boolean;
  onToggleCompare: () => void;
}) {
  const leadPhoto = bike.gallery[0];
  const assetMeta = ASSETS_BY_ID[leadPhoto.assetId];
  const isCbu = bike.indiaStatus !== "Active India Retail";

  return (
    <article className="ktm-cat-card">
      <div className="ktm-cat-card-top">
        <span className="ktm-cat-numeral">{bike.numeral}</span>
        <span className={`ktm-cat-status ${isCbu ? "is-cbu" : ""}`}>
          {bike.indiaStatus}
        </span>
      </div>

      <Link
        href={`/models/${bike.slug}`}
        className={`ktm-cat-media ${leadPhoto.isCutout ? "is-cutout" : "is-photo"}`}
        aria-label={`View photographs and specs for ${bike.name}`}
      >
        <img
          src={leadPhoto.src}
          alt={assetMeta?.alt ?? `${bike.name} authentic photograph`}
        />
        <span className="ktm-cat-photo-count">
          {bike.gallery.length} {bike.gallery.length === 1 ? "verified photo" : "verified photos"}
        </span>
      </Link>

      <div className="ktm-cat-card-meta">
        <span className="ktm-cat-seg-tag">
          {bike.segment.toUpperCase()} &bull; {bike.displacementCc} cc
        </span>
        <span
          className="ktm-cat-swatch-dot"
          style={{ backgroundColor: leadPhoto.swatchHex }}
          title={leadPhoto.label}
        />
      </div>

      <h2 className="ktm-cat-card-name">
        <Link href={`/models/${bike.slug}`}>{bike.name}</Link>
      </h2>
      <p className="ktm-cat-card-tagline">{bike.tagline}</p>

      {assetMeta && (
        <p className="ktm-cat-credit">
          Photo: {assetMeta.creditAuthor} ({assetMeta.license})
        </p>
      )}

      <dl className="ktm-cat-card-specs">
        <div>
          <dt>Power</dt>
          <dd>{bike.power}</dd>
        </div>
        <div>
          <dt>Torque</dt>
          <dd>{bike.torque}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{bike.weight}</dd>
        </div>
        <div>
          <dt>Seat Height</dt>
          <dd>{bike.seatHeight}</dd>
        </div>
      </dl>

      <div className="ktm-cat-card-price-row">
        <div>
          <span className="ktm-cat-card-price">{formatInr(bike.priceInr)}</span>
          <span className="ktm-cat-card-price-note">{bike.priceLabelNote}</span>
        </div>
      </div>

      <div className="ktm-cat-card-actions">
        <Link href={`/models/${bike.slug}`} className="ktm-cat-btn-primary">
          Specs &amp; Gallery
        </Link>
        {bike.showroomSlotIndex !== null && (
          <Link href={`/?bike=${bike.id}#bikes`} className="ktm-cat-btn-ghost">
            Showroom View
          </Link>
        )}
        <button
          type="button"
          className="ktm-cat-btn-ghost"
          onClick={() => addToCart(bike.id, leadPhoto.id)}
        >
          {inCart ? "In Garage" : "Save"}
        </button>
        <button
          type="button"
          className={`ktm-cat-btn-ghost ${inCompare ? "is-checked" : ""}`}
          aria-pressed={inCompare}
          onClick={onToggleCompare}
        >
          {inCompare ? "Comparing" : "+ Compare"}
        </button>
      </div>
    </article>
  );
}
