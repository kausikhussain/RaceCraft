"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BIKES_BY_ID, KTM_INDIA_CATALOG, type BikeId } from "@/data/bikes";
import { ENQUIRY_CHANNELS, OFFICIAL_KTM_LINKS, SITE_IDENTITY } from "@/data/siteConfig";
import { formatInr } from "@/lib/formatInr";
import { openEnquiryModal } from "@/state/showroomStore";
import { Headline } from "@/components/text/Headline";
import { Odometer } from "@/components/text/Odometer";
import { Button } from "@/components/ui/Button";
import "./PricingView.css";

const STATE_RTO_NOTES: Record<string, string> = {
  "Bengaluru (Karnataka)": "Karnataka applies progressive lifetime road tax bands by ex-showroom bracket plus green cess and HSRP fees.",
  "Delhi NCR": "Delhi RTO applies displacement/slabs plus MCD parking charge and 5-year mandatory third-party liability insurance.",
  "Mumbai (Maharashtra)": "Maharashtra applies state registration slabs plus Octroi-equivalent local registration adjustments.",
  "Pune (Maharashtra)": "Maharashtra state tax structure plus regional dealer handling and comprehensive OD/TP cover.",
  "Chennai (Tamil Nadu)": "Tamil Nadu life-time road tax slab plus standard Smart Card RC & HSRP kit.",
  "Hyderabad (Telangana)": "Telangana life tax bracket computed on invoice value plus Fastag/HSRP documentation.",
  "Kochi (Kerala)": "Kerala progressive motor vehicle tax structure based on engine displacement and vehicle price.",
  "Ahmedabad (Gujarat)": "Gujarat state lifetime MV tax slab plus standard 1+5 comprehensive insurance options.",
};

export function PricingView() {
  const [selectedBikeId, setSelectedBikeId] = useState<BikeId>("rc-390");
  const [city, setCity] = useState<string>(ENQUIRY_CHANNELS.cityOptions[0]);
  const bike = BIKES_BY_ID[selectedBikeId];

  return (
    <div className="page-shell ktm-prc-shell">
      <div className="page-inner">
        <header className="ktm-prc-header">
          <div>
            <p className="ktm-prc-eyebrow">Transparent India Price Discovery</p>
            <Headline as="h1" text="ON-ROAD PRICE GUIDE" className="ktm-prc-title" immediate />
            <p className="ktm-prc-lead">
              We display verified Ex-Showroom baselines and never invent fabricated state RTO rupee totals. Final city on-road figures are confirmed by authorized KTM India dealerships or KTM&apos;s live price portal.
            </p>
          </div>
          <Button
            label="Official KTM On-Road Calculator"
            variant="outline-dark"
            href={OFFICIAL_KTM_LINKS.onRoadPrice}
            external
          />
        </header>

        <section className="ktm-prc-grid" aria-label="Interactive price selector">
          <div className="ktm-prc-card">
            <h2 className="ktm-prc-card-h">1. Select Motorcycle & City</h2>
            <div className="ktm-prc-inputs">
              <label className="ktm-prc-field">
                <span>KTM India Model</span>
                <select value={selectedBikeId} onChange={(e) => setSelectedBikeId(e.target.value as BikeId)}>
                  {KTM_INDIA_CATALOG.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} — {formatInr(b.priceInr)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="ktm-prc-field">
                <span>Registration City / State</span>
                <select value={city} onChange={(e) => setCity(e.target.value)}>
                  {ENQUIRY_CHANNELS.cityOptions.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="ktm-prc-breakdown">
              <div className="ktm-prc-row">
                <span>Verified Ex-Showroom Reference</span>
                <strong className="ktm-prc-highlight">
                  <Odometer value={formatInr(bike.priceInr)} animateOnMount={false} />
                </strong>
              </div>
              <div className="ktm-prc-row">
                <span>State RTO & Road Tax ({city})</span>
                <span>Calculated at dealer / ktm.com per state slab</span>
              </div>
              <div className="ktm-prc-row">
                <span>1Y Own-Damage + 5Y Third-Party Insurance</span>
                <span>Varies by insurer IDV & zero-dep add-ons</span>
              </div>
              <div className="ktm-prc-row">
                <span>Estimated Total On-Road ({city})</span>
                <strong>Quoted by authorized dealer</strong>
              </div>
            </div>

            <p className="ktm-prc-city-note">
              {STATE_RTO_NOTES[city]}
            </p>

            <div className="ktm-prc-actions">
              <Button
                label={`Request ${city.split(" ")[0]} Quote`}
                variant="orange"
                onClick={() => openEnquiryModal("price-quote", { bikeId: bike.id, city })}
              />
              <Button
                label="Check on ktm.com/en-in"
                variant="outline-dark"
                href={OFFICIAL_KTM_LINKS.onRoadPrice}
                external
              />
              <Link href={`/models/${bike.slug}`} className="ktm-prc-detail-link">
                Inspect {bike.shortName} Specs & Photos →
              </Link>
            </div>
          </div>

          <div className="ktm-prc-list-card">
            <h2 className="ktm-prc-card-h">Full Ex-Showroom Index (INR)</h2>
            <ul className="ktm-prc-index-list">
              {KTM_INDIA_CATALOG.map((b) => (
                <li key={b.id} className={b.id === selectedBikeId ? "is-selected" : ""}>
                  <button type="button" onClick={() => setSelectedBikeId(b.id)}>
                    <span>
                      <strong>{b.name}</strong>
                      <small>{b.segment.toUpperCase()} · {b.indiaStatus}</small>
                    </span>
                    <span className="ktm-prc-item-price">{formatInr(b.priceInr)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <p className="ktm-prc-disclaimer">{SITE_IDENTITY.pricingNotice}</p>
      </div>
    </div>
  );
}

