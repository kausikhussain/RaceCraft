import type { Metadata } from "next";
import React from "react";
import { OFFICIAL_KTM_LINKS } from "@/data/siteConfig";
import { ShowroomChrome } from "@/components/ShowroomChrome";
import { Headline } from "@/components/text/Headline";
import { SubpageCtaBar } from "@/components/SubpageCtaBar";
import { FooterSection } from "@/components/FooterSection";
import "@/styles/editorialPages.css";

export const metadata: Metadata = {
  title: "KTM Ownership, Genuine Parts & Trade-In",
  description:
    "Overview of KTM genuine spare parts, service care guidance, finance enquiry path, and trade-in valuation requests.",
};

export default function OwnershipPage() {
  return (
    <ShowroomChrome markPreloaderImmediate>
      <div className="page-shell ktm-ed-shell">
        <div className="page-inner">
          <header className="ktm-ed-header">
            <div>
              <p className="ktm-ed-eyebrow">Service, Genuine Parts & Exchange</p>
              <Headline as="h1" text="OWNERSHIP & CARE" className="ktm-ed-title" immediate />
              <p className="ktm-ed-lead">
                Genuine KTM service intervals, Bajaj-supported authorized workshops across India, and transparent trade-in evaluation enquiries—without invented EMI figures or unverified service promises.
              </p>
            </div>
            <SubpageCtaBar
              primaryLabel="Request Trade-In Valuation"
              enquiryKind="trade-sell"
              secondaryHref="/pricing"
              secondaryLabel="Check Ex-Showroom Guide"
            />
          </header>

          <section className="ktm-ed-grid" aria-label="Ownership pillars">
            <article className="ktm-ed-card">
              <span>01 · Genuine OEM Parts</span>
              <h2>WP Suspension & Consumables</h2>
              <p>
                Authorized KTM workshops stock OEM brake pads, air/oil filters, DOHC timing components, and WP fork seals sized accurately per platform.
              </p>
            </article>
            <article className="ktm-ed-card">
              <span>02 · Motorcycle Trade-In</span>
              <h2>Exchange Enquiry Flow</h2>
              <p>
                Submit your current motorcycle registration city, model year, and odometer reading to receive an authorized dealer trade-in callback.
              </p>
            </article>
            <article className="ktm-ed-card">
              <span>03 · Warranty & Finance</span>
              <h2>Confirmed at Dealership</h2>
              <p>
                Exact down-payment schemes, EMI tenures, and extended warranty eligibility depend on state and partner bank terms confirmed at quotation.
              </p>
            </article>
          </section>

          <div className="ktm-ed-banner">
            <p>
              Ready to evaluate upgrading from an existing street or dual-sport motorcycle? Start an enquiry or verify dealer availability online.
            </p>
            <SubpageCtaBar
              primaryLabel="Start Exchange Enquiry"
              enquiryKind="trade-sell"
              secondaryHref={OFFICIAL_KTM_LINKS.findDealer}
              secondaryLabel="Official KTM Dealers ↗"
              external
            />
          </div>
        </div>
      </div>
      <FooterSection />
    </ShowroomChrome>
  );
}

