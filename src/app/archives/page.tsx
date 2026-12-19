import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { BIKES_BY_ID } from "@/data/bikes";
import { EDITORIAL_DISPATCHES, OFFICIAL_KTM_LINKS } from "@/data/siteConfig";
import { formatInr } from "@/lib/formatInr";
import { ShowroomChrome } from "@/components/ShowroomChrome";
import { Headline } from "@/components/text/Headline";
import { Button } from "@/components/ui/Button";
import { FooterSection } from "@/components/FooterSection";
import "@/styles/editorialPages.css";

export const metadata: Metadata = {
  title: "Racing & Engineering Editorial Archives",
  description:
    "Explore verified KTM factory R&D, MotoGP, Moto3, Enduro Championship, and RC 8C track hardware articles paired with KTM India platforms.",
};

export default function ArchivesIndexPage() {
  return (
    <ShowroomChrome markPreloaderImmediate>
      <div className="page-shell ktm-ed-shell">
        <div className="page-inner">
          <header className="ktm-ed-header">
            <div>
              <p className="ktm-ed-eyebrow">Editorial Archive · Verified Wikimedia &amp; KTM AG Records</p>
              <Headline as="h1" text="RACING & ENGINEERING ARCHIVES" className="ktm-ed-title" immediate />
              <p className="ktm-ed-lead">
                Six factual motorsport, chassis R&amp;D, and factory paddock features anchored exclusively to documented Creative Commons / VRTS photography and connected to corresponding India models.
              </p>
            </div>
            <Button
              label="Official KTM Pro-XP ↗"
              variant="outline-dark"
              href={OFFICIAL_KTM_LINKS.proXp}
              external
            />
          </header>

          <section className="ktm-arch-grid" aria-label="Editorial archive articles">
            {EDITORIAL_DISPATCHES.map((item) => {
              const bike = BIKES_BY_ID[item.bikeId];
              return (
                <article key={item.id} className="ktm-arch-card">
                  <Link href={`/archives/${item.slug}`} className="ktm-arch-media">
                    <img src={item.src} alt={`${item.title} — ${item.photographer}`} />
                  </Link>
                  <div className="ktm-arch-card-body">
                    <div className="ktm-arch-meta">
                      <span>{item.category}</span>
                      <span>{item.dateLabel}</span>
                    </div>
                    <h2>
                      <Link href={`/archives/${item.slug}`}>{item.title}</Link>
                    </h2>
                    <p className="ktm-arch-summary">{item.summary}</p>
                    <p className="ktm-arch-credit">
                      Photo: {item.photographer} ({item.license}) &middot; {item.location}
                    </p>
                    <div className="ktm-arch-actions">
                      <Link href={`/archives/${item.slug}`} className="ktm-arch-read-link">
                        Read Article →
                      </Link>
                      {bike && (
                        <Link
                          href={`/models/${bike.slug}`}
                          style={{ fontSize: 12, color: "var(--bone)", textDecoration: "none", fontWeight: 700 }}
                        >
                          {bike.shortName} · {formatInr(bike.priceInr)}
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        </div>
      </div>
      <FooterSection />
    </ShowroomChrome>
  );
}
