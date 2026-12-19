import type { Metadata } from "next";
import React from "react";
import { ASSET_MANIFEST } from "@/data/assetManifest";
import { OFFICIAL_KTM_LINKS, SITE_IDENTITY } from "@/data/siteConfig";
import { ShowroomChrome } from "@/components/ShowroomChrome";
import { Headline } from "@/components/text/Headline";
import { FooterSection } from "@/components/FooterSection";
import "@/styles/editorialPages.css";

export const metadata: Metadata = {
  title: "Disclosure, Privacy & Open-License Credits",
  description:
    "Independent portfolio scope disclosure, enquiry privacy boundary, and complete attribution log for all photography in KTM Bikeville.",
};

export default function LegalPage() {
  return (
    <ShowroomChrome markPreloaderImmediate>
      <div className="page-shell ktm-ed-shell">
        <div className="page-inner">
          <header className="ktm-ed-header">
            <div>
              <p className="ktm-ed-eyebrow">Legal Notice &middot; Image Provenance</p>
              <Headline as="h1" text="DISCLOSURE & CREDITS" className="ktm-ed-title" immediate />
              <p className="ktm-ed-lead">{SITE_IDENTITY.disclaimer}</p>
            </div>
          </header>

          <section className="ktm-ed-grid" aria-label="Legal and operational boundaries">
            <article className="ktm-ed-card">
              <span>01 &middot; Independent Status</span>
              <h2>Non-Affiliation Statement</h2>
              <p>
                KTM, Duke, RC, Super Duke, Adventure, EXC-F, and Ready to Race are trademarks of KTM AG. Ex-showroom prices and technical sheets are cited for informational portfolio reference only; visit{" "}
                <a
                  href={OFFICIAL_KTM_LINKS.home}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--orange)" }}
                >
                  ktm.com/en-in ↗
                </a>{" "}
                for official purchases.
              </p>
            </article>

            <article className="ktm-ed-card">
              <span>02 &middot; Privacy Boundary</span>
              <h2>Enquiry &amp; Garage Storage</h2>
              <p>
                Garage selections persist strictly in local browser storage and never transmit without interaction. Showroom enquiry submissions validate via Zod and intentionally return HTTP 503 unless operator webhook or email credentials are configured.
              </p>
            </article>

            <article className="ktm-ed-card">
              <span>03 &middot; Media Ethics</span>
              <h2>Authentic Photography Only</h2>
              <p>
                Zero synthetic CAD bike placeholders, cartoon SVG bikes, or uncredited stock photos are rendered. Every photograph below carries verifiable Wikimedia Commons / KTM AG VRTS or Creative Commons provenance.
              </p>
            </article>
          </section>

          <section style={{ marginTop: 44 }} aria-label="Asset attribution manifest">
            <p className="ktm-ed-eyebrow">Complete Local Asset Log ({ASSET_MANIFEST.length} Files)</p>
            <h2
              style={{
                margin: "0 0 16px",
                fontSize: "clamp(22px, 2.4vw, 30px)",
                fontWeight: 900,
                textTransform: "uppercase",
              }}
            >
              Media Provenance &amp; Licenses
            </h2>

            <div
              style={{
                overflowX: "auto",
                borderRadius: 14,
                border: "1px solid rgba(247, 245, 242, 0.14)",
                background: "var(--coal)",
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: 760,
                  textAlign: "left",
                  fontSize: 13,
                }}
              >
                <thead>
                  <tr style={{ background: "rgba(11, 11, 12, 0.65)", color: "var(--steel)" }}>
                    <th style={{ padding: "12px 14px" }}>Preview</th>
                    <th style={{ padding: "12px 14px" }}>Subject Model</th>
                    <th style={{ padding: "12px 14px" }}>Generation Depicted</th>
                    <th style={{ padding: "12px 14px" }}>Creator / Source</th>
                    <th style={{ padding: "12px 14px" }}>License</th>
                  </tr>
                </thead>
                <tbody>
                  {ASSET_MANIFEST.map((rec) => (
                    <tr
                      key={rec.id}
                      style={{ borderTop: "1px solid rgba(247, 245, 242, 0.08)" }}
                    >
                      <td style={{ padding: "10px 14px" }}>
                        <img
                          src={rec.src}
                          alt={rec.alt}
                          style={{
                            width: 64,
                            height: 42,
                            objectFit: rec.kind === "studio-cutout" ? "contain" : "cover",
                            borderRadius: 6,
                            background: "#0b0b0c",
                          }}
                          loading="lazy"
                        />
                      </td>
                      <th scope="row" style={{ padding: "10px 14px", fontWeight: 800 }}>
                        {rec.subjectModel}
                      </th>
                      <td style={{ padding: "10px 14px", color: "var(--bone)" }}>
                        {rec.photographedGeneration}
                      </td>
                      <td style={{ padding: "10px 14px", color: "var(--bone)" }}>
                        {rec.sourcePageUrl.startsWith("http") ? (
                          <a
                            href={rec.sourcePageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "var(--orange)", textDecoration: "none", fontWeight: 700 }}
                          >
                            {rec.creditAuthor} ↗
                          </a>
                        ) : (
                          rec.creditAuthor
                        )}
                      </td>
                      <td style={{ padding: "10px 14px", color: "var(--steel)" }}>
                        {rec.license}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
      <FooterSection />
    </ShowroomChrome>
  );
}
