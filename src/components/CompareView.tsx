"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { KTM_INDIA_CATALOG, type BikeId, type KtmBike } from "@/data/bikes";
import { SITE_IDENTITY } from "@/data/siteConfig";
import { formatInr } from "@/lib/formatInr";
import { openEnquiryModal, setCompareSlugs, useShowroomStore } from "@/state/showroomStore";
import { Headline } from "@/components/text/Headline";
import { Button } from "@/components/ui/Button";
import "./CompareView.css";

type CompareGroupId = "all" | "overview" | "powertrain" | "chassis";

interface CompareRow {
  label: string;
  group: Exclude<CompareGroupId, "all">;
  getVal: (b: KtmBike) => string;
}

const ROWS: readonly CompareRow[] = [
  { label: "Segment", group: "overview", getVal: (b) => b.segment.toUpperCase() },
  { label: "India Availability", group: "overview", getVal: (b) => b.indiaStatus },
  { label: "Ex-Showroom Reference", group: "overview", getVal: (b) => formatInr(b.priceInr) },
  { label: "Engine Architecture", group: "powertrain", getVal: (b) => b.engine },
  { label: "Displacement", group: "powertrain", getVal: (b) => `${b.displacementCc} cc` },
  { label: "Max Power", group: "powertrain", getVal: (b) => b.power },
  { label: "Max Torque", group: "powertrain", getVal: (b) => b.torque },
  { label: "Transmission", group: "powertrain", getVal: (b) => b.transmission },
  { label: "Kerb / Chassis Weight", group: "chassis", getVal: (b) => b.weight },
  { label: "Fuel Tank Capacity", group: "chassis", getVal: (b) => b.fuelCapacity },
  { label: "Seat Height", group: "chassis", getVal: (b) => b.seatHeight },
  { label: "Wheelbase", group: "chassis", getVal: (b) => `${b.wheelbaseMm} mm` },
  { label: "Suspension", group: "chassis", getVal: (b) => b.suspension },
  { label: "Brakes & ABS", group: "chassis", getVal: (b) => b.brakes },
  { label: "Electronics", group: "overview", getVal: (b) => b.electronics },
];

export function CompareView({
  initialLeft = "",
  initialRight = "",
  initialThird = "",
}: {
  initialLeft?: string;
  initialRight?: string;
  initialThird?: string;
}) {
  const savedCompare = useShowroomStore((s) => s.compareSlugs);
  const resolveBike = (slug: string, fallback: BikeId): KtmBike =>
    KTM_INDIA_CATALOG.find((b) => b.slug === slug || b.id === slug) ??
    KTM_INDIA_CATALOG.find((b) => b.id === fallback)!;

  const [leftId, setLeftId] = useState<string>(
    resolveBike(initialLeft || savedCompare[0] || "rc-390", "rc-390").slug
  );
  const [rightId, setRightId] = useState<string>(
    resolveBike(initialRight || savedCompare[1] || "ktm-390-duke", "ktm-390-duke").slug
  );
  const [thirdId, setThirdId] = useState<string>(initialThird || savedCompare[2] || "none");
  const [diffOnly, setDiffOnly] = useState(false);
  const [groupFilter, setGroupFilter] = useState<CompareGroupId>("all");

  useEffect(() => {
    const activeSlugs = [leftId, rightId, ...(thirdId !== "none" ? [thirdId] : [])];
    setCompareSlugs(activeSlugs);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("left", leftId);
      url.searchParams.set("right", rightId);
      if (thirdId !== "none") url.searchParams.set("third", thirdId);
      else url.searchParams.delete("third");
      window.history.replaceState({}, "", url);
    }
  }, [leftId, rightId, thirdId]);

  const selectedBikes = useMemo(() => {
    const slugs = [leftId, rightId, ...(thirdId !== "none" ? [thirdId] : [])];
    return slugs
      .map((s) => KTM_INDIA_CATALOG.find((b) => b.slug === s))
      .filter((b): b is KtmBike => Boolean(b));
  }, [leftId, rightId, thirdId]);

  const visibleRows = useMemo(() => {
    return ROWS.filter((row) => {
      if (groupFilter !== "all" && row.group !== groupFilter) return false;
      if (!diffOnly) return true;
      const vals = selectedBikes.map((b) => row.getVal(b));
      return new Set(vals).size > 1;
    });
  }, [diffOnly, groupFilter, selectedBikes]);

  return (
    <div className="page-shell ktm-cmp-shell">
      <div className="page-inner">
        <header className="ktm-cmp-header">
          <div>
            <p className="ktm-cmp-eyebrow">Side-by-Side Specification Audit</p>
            <Headline as="h1" text="COMPARE KTM MODELS" className="ktm-cmp-title" immediate />
            <p className="ktm-cmp-lead">
              Unpublished CBU / competition specs are labeled transparently (&ldquo;Not published&rdquo;)—never coerced to zero.
            </p>
          </div>
          <Button label="Browse Full Catalogue" variant="outline-dark" href="/models" />
        </header>

        <section className="ktm-cmp-controls" aria-label="Choose motorcycles to compare">
          <label className="ktm-cmp-select-box">
            <span>Motorcycle A</span>
            <select value={leftId} onChange={(e) => setLeftId(e.target.value)}>
              {KTM_INDIA_CATALOG.map((b) => (
                <option key={b.slug} value={b.slug}>{b.name} — {formatInr(b.priceInr)}</option>
              ))}
            </select>
          </label>

          <label className="ktm-cmp-select-box">
            <span>Motorcycle B</span>
            <select value={rightId} onChange={(e) => setRightId(e.target.value)}>
              {KTM_INDIA_CATALOG.map((b) => (
                <option key={b.slug} value={b.slug}>{b.name} — {formatInr(b.priceInr)}</option>
              ))}
            </select>
          </label>

          <label className="ktm-cmp-select-box">
            <span>Motorcycle C (Optional)</span>
            <select value={thirdId} onChange={(e) => setThirdId(e.target.value)}>
              <option value="none">— None (2 Bikes) —</option>
              {KTM_INDIA_CATALOG.map((b) => (
                <option key={b.slug} value={b.slug}>{b.name} — {formatInr(b.priceInr)}</option>
              ))}
            </select>
          </label>

          <label className="ktm-cmp-diff-toggle">
            <input type="checkbox" checked={diffOnly} onChange={(e) => setDiffOnly(e.target.checked)} />
            <span>Highlight differences only</span>
          </label>
        </section>

        <div className="ktm-cmp-groups" role="group" aria-label="Filter specification groups">
          {(
            [
              ["all", "All Specifications"],
              ["overview", "Market & Electronics"],
              ["powertrain", "Engine & Gearbox"],
              ["chassis", "Chassis, Weight & Brakes"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`ktm-cmp-group-btn ${groupFilter === id ? "is-active" : ""}`}
              onClick={() => setGroupFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="ktm-cmp-table-wrap">
          <table className="ktm-cmp-table">
            <thead>
              <tr>
                <th scope="col">Specification</th>
                {selectedBikes.map((bike) => (
                  <th key={bike.slug} scope="col">
                    <Link
                      href={`/models/${bike.slug}`}
                      style={{
                        display: "block",
                        marginBottom: 10,
                        borderRadius: 10,
                        overflow: "hidden",
                        background: "#0d0e11",
                        aspectRatio: "16 / 9",
                      }}
                    >
                      <img
                        src={bike.gallery[0].src}
                        alt={bike.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          display: "block",
                          objectFit: bike.gallery[0].isCutout ? "contain" : "cover",
                          padding: bike.gallery[0].isCutout ? 6 : 0,
                        }}
                      />
                    </Link>
                    <Link href={`/models/${bike.slug}`} className="ktm-cmp-col-title">
                      {bike.name}
                    </Link>
                    <div className="ktm-cmp-col-actions">
                      {bike.showroomSlotIndex !== null ? (
                        <Link href={`/?bike=${bike.id}#bikes`}>Showroom</Link>
                      ) : (
                        <Link href={`/models/${bike.slug}`}>Photo Gallery</Link>
                      )}
                      <button
                        type="button"
                        onClick={() => openEnquiryModal("test-ride", { bikeId: bike.id })}
                      >
                        Test Ride
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => {
                const values = selectedBikes.map((b) => row.getVal(b));
                const differs = new Set(values).size > 1;
                return (
                  <tr key={row.label} className={differs ? "is-diff" : ""}>
                    <th scope="row">{row.label}</th>
                    {selectedBikes.map((bike, idx) => (
                      <td key={`${row.label}-${bike.slug}-${idx}`}>
                        {values[idx]}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="ktm-cmp-note">{SITE_IDENTITY.pricingNotice}</p>
      </div>
    </div>
  );
}

