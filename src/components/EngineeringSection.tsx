"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ENGINEERING_PILLARS, OFFICIAL_KTM_LINKS } from "@/data/siteConfig";
import { Headline } from "@/components/text/Headline";
import { Paragraph } from "@/components/text/Paragraph";
import { Button } from "@/components/ui/Button";
import "./EngineeringSection.css";

export function EngineeringSection() {
  const [activeId, setActiveId] = useState<string>(ENGINEERING_PILLARS[0].id);
  const active = ENGINEERING_PILLARS.find((p) => p.id === activeId) ?? ENGINEERING_PILLARS[0];

  return (
    <section
      id="engineering"
      data-section-sleep="true"
      data-asleep="false"
      className="ktm-eng-section"
      aria-label="KTM engineering systems and chassis architecture"
    >
      <div className="ktm-eng-container">
        <header className="ktm-eng-header-grid">
          <div>
            <p className="ktm-eng-eyebrow">05 · Documented Hardware Architecture</p>
            <Headline as="h2" text="ENGINEERED IN MATTIGHOFEN" className="ktm-eng-title" />
            <Paragraph
              text="Transparent engineering overview anchored exclusively to KTM AG press photographs and published technical architecture—never procedural mock CAD assemblies."
              className="ktm-eng-lead"
            />
          </div>
          <div className="ktm-eng-header-cta">
            <Button
              label="Official KTM India Technical Index ↗"
              variant="outline-dark"
              href={OFFICIAL_KTM_LINKS.models}
              external
            />
          </div>
        </header>

        <div className="ktm-eng-tabs" role="tablist" aria-label="Engineering pillars">
          {ENGINEERING_PILLARS.map((pillar) => {
            const selected = pillar.id === active.id;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`ktm-eng-tab ${selected ? "is-active" : ""}`}
                onClick={() => setActiveId(pillar.id)}
              >
                <span className="ktm-eng-tab-kicker">{pillar.eyebrow}</span>
                <strong>{pillar.title}</strong>
              </button>
            );
          })}
        </div>

        <div className="ktm-eng-feature-grid" role="tabpanel" aria-label={active.title}>
          <figure className="ktm-eng-photo-panel">
            <div className="ktm-eng-photo-frame">
              <img
                src={active.src}
                alt={`${active.title} — ${active.credit}`}
                className={`ktm-eng-photo ${active.src.endsWith(".png") ? "is-cutout" : ""}`}
              />
            </div>
            <figcaption className="ktm-eng-caption">
              <span>{active.credit}</span>
              <a href={active.sourceUrl} target="_blank" rel="noopener noreferrer">
                Verify Specs ↗
              </a>
            </figcaption>
          </figure>

          <div className="ktm-eng-dossier">
            <span className="ktm-eng-dossier-tag">{active.eyebrow}</span>
            <h3 className="ktm-eng-dossier-title">{active.title}</h3>
            <p className="ktm-eng-dossier-copy">{active.summary}</p>

            <div className="ktm-eng-models-block">
              <span className="ktm-eng-models-label">Published Model Applications</span>
              <div className="ktm-eng-models-pills">
                {active.models.map((m) => (
                  <Link key={m} href="/models" className="ktm-eng-model-chip">
                    {m}
                  </Link>
                ))}
              </div>
            </div>

            <div className="ktm-eng-dossier-foot">
              <Button label="Compare Platforms" variant="orange" href="/compare" />
              <Button label="Browse Verified Models" variant="dark" href="/models" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
