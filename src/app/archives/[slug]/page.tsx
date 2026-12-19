import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ASSETS_BY_ID } from "@/data/assetManifest";
import { BIKES_BY_ID } from "@/data/bikes";
import { EDITORIAL_DISPATCHES, OFFICIAL_KTM_LINKS } from "@/data/siteConfig";
import { formatInr } from "@/lib/formatInr";
import { ShowroomChrome } from "@/components/ShowroomChrome";
import { Headline } from "@/components/text/Headline";
import { Button } from "@/components/ui/Button";
import { FooterSection } from "@/components/FooterSection";
import "@/styles/editorialPages.css";

export function generateStaticParams() {
  return EDITORIAL_DISPATCHES.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = EDITORIAL_DISPATCHES.find((d) => d.slug === slug);
  if (!item) return { title: "Archive Dispatch Not Found" };
  return {
    title: item.title,
    description: item.summary,
  };
}

export default async function ArchiveArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idx = EDITORIAL_DISPATCHES.findIndex((d) => d.slug === slug);
  if (idx === -1) notFound();

  const item = EDITORIAL_DISPATCHES[idx];
  const prevItem = EDITORIAL_DISPATCHES[(idx - 1 + EDITORIAL_DISPATCHES.length) % EDITORIAL_DISPATCHES.length];
  const nextItem = EDITORIAL_DISPATCHES[(idx + 1) % EDITORIAL_DISPATCHES.length];
  const asset = ASSETS_BY_ID[item.assetId];
  const bike = BIKES_BY_ID[item.bikeId];

  return (
    <ShowroomChrome markPreloaderImmediate>
      <div className="page-shell ktm-ed-shell">
        <div className="page-inner">
          <nav
            aria-label="Breadcrumb"
            style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 13, color: "var(--steel)", marginBottom: 18 }}
          >
            <Link href="/" style={{ color: "var(--bone)", textDecoration: "none" }}>
              Showroom
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/archives" style={{ color: "var(--bone)", textDecoration: "none" }}>
              Editorial Archives
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{item.title}</span>
          </nav>

          <header className="ktm-ed-header">
            <div>
              <p className="ktm-ed-eyebrow">
                {item.category} &middot; {item.eventLabel} &middot; {item.dateLabel}
              </p>
              <Headline as="h1" text={item.title} className="ktm-ed-title" immediate />
              <p className="ktm-ed-lead">
                {item.subtitle} &mdash; {item.location}
              </p>
            </div>
            <Button label="All Archives" variant="outline-dark" href="/archives" />
          </header>

          <div className="ktm-art-layout">
            <article>
              <figure className="ktm-art-figure">
                <img src={item.src} alt={asset?.alt ?? item.title} />
                <figcaption>
                  <span>
                    Photographer: {item.photographer} ({item.license})
                  </span>
                  <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                    Verify on Wikimedia Commons ↗
                  </a>
                </figcaption>
              </figure>

              <div className="ktm-art-prose">
                {item.articleParagraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>
            </article>

            <aside className="ktm-art-sidebar" aria-label="Technical notes and matched motorcycle">
              <div className="ktm-art-tech-card">
                <h2>Engineering Focus</h2>
                <dl>
                  {item.technicalFocus.map((row) => (
                    <div key={row.label}>
                      <dt>{row.label}</dt>
                      <dd>{row.detail}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {bike && (
                <div className="ktm-art-bike-card">
                  <h2>Connected India Platform</h2>
                  <p style={{ margin: 0, fontSize: 12, color: "var(--bone)" }}>{item.bikeMatchNote}</p>
                  <div style={{ borderRadius: 10, overflow: "hidden", background: "#0d0e11", aspectRatio: "16 / 10" }}>
                    <img
                      src={bike.gallery[0].src}
                      alt={bike.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: bike.gallery[0].isCutout ? "contain" : "cover",
                        padding: bike.gallery[0].isCutout ? 8 : 0,
                        display: "block",
                      }}
                    />
                  </div>
                  <strong style={{ fontSize: 20 }}>{bike.name}</strong>
                  <span style={{ fontSize: 18, fontWeight: 900, color: "var(--orange)" }}>
                    {formatInr(bike.priceInr)} <small style={{ fontSize: 11, color: "var(--steel)" }}>Ex-Showroom Ref</small>
                  </span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    <Button label="Model Dossier →" variant="orange" href={`/models/${bike.slug}`} />
                    {bike.showroomSlotIndex !== null && (
                      <Button label="Showroom" variant="outline-dark" href={`/?bike=${bike.id}#bikes`} />
                    )}
                  </div>
                </div>
              )}

              <div className="ktm-art-tech-card">
                <h2>Official KTM Ride Portal</h2>
                <p style={{ margin: 0, fontSize: 13, color: "var(--bone)", lineHeight: 1.5 }}>
                  Official rider events and Pro-XP track/trail calendars are published directly on KTM India&apos;s portal rather than fabricated locally.
                </p>
                <Button
                  label="Visit KTM Pro-XP ↗"
                  variant="outline-dark"
                  href={OFFICIAL_KTM_LINKS.proXp}
                  external
                />
              </div>
            </aside>
          </div>

          <nav className="ktm-art-pager" aria-label="Previous and next editorial articles">
            <Link href={`/archives/${prevItem.slug}`} className="ktm-art-pager-card">
              <span>← PREVIOUS DISPATCH</span>
              <strong>{prevItem.title}</strong>
            </Link>
            <Link href={`/archives/${nextItem.slug}`} className="ktm-art-pager-card">
              <span>NEXT DISPATCH →</span>
              <strong>{nextItem.title}</strong>
            </Link>
          </nav>
        </div>
      </div>
      <FooterSection />
    </ShowroomChrome>
  );
}
