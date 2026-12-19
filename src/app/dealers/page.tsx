import type { Metadata } from "next";
import React from "react";
import { OFFICIAL_KTM_LINKS, SITE_IDENTITY } from "@/data/siteConfig";
import { ShowroomChrome } from "@/components/ShowroomChrome";
import { Headline } from "@/components/text/Headline";
import { SubpageCtaBar } from "@/components/SubpageCtaBar";
import { FooterSection } from "@/components/FooterSection";
import "@/styles/editorialPages.css";

export const metadata: Metadata = {
  title: "KTM India Authorized Dealer Locator Guide",
  description:
    "Connect to official KTM India dealer & service locator tools across Bengaluru, Mumbai, Delhi NCR, Chennai, Hyderabad, Kochi, and Pune.",
};

export default function DealersPage() {
  return (
    <ShowroomChrome markPreloaderImmediate>
      <div className="page-shell ktm-ed-shell">
        <div className="page-inner">
          <header className="ktm-ed-header">
            <div>
              <p className="ktm-ed-eyebrow">Authoritative Network Directory</p>
              <Headline as="h1" text="DEALER & SERVICE NETWORK" className="ktm-ed-title" immediate />
              <p className="ktm-ed-lead">
                Live KTM India showroom addresses, test-ride fleets, and CBU big-bike allocations are routed strictly through the official KTM India dealer locator—no fabricated store addresses or unverified ratings are invented here.
              </p>
            </div>
            <SubpageCtaBar
              primaryLabel="Request Dealer Callback"
              enquiryKind="test-ride"
              secondaryHref={OFFICIAL_KTM_LINKS.findDealer}
              secondaryLabel="Open Official Locator ↗"
              external
            />
          </header>

          <section className="ktm-ed-grid" aria-label="Dealer hub capabilities">
            <article className="ktm-ed-card">
              <span>01 · Official Hub</span>
              <h2>Authorized Street Showrooms</h2>
              <p>
                Cover 160/200/250/390 Duke, RC 160/200/390, 250/390 Adventure X/S/R, and 390 Enduro R sales, periodic servicing, and genuine parts.
              </p>
            </article>
            <article className="ktm-ed-card">
              <span>02 · Flagship CBU</span>
              <h2>Big Bike & Competition Desk</h2>
              <p>
                Limited-import CBU models including the 1390 Super Duke R, 1290 Super Adventure S, and 350 EXC-F Six Days require direct allocation confirmation.
              </p>
            </article>
            <article className="ktm-ed-card">
              <span>03 · Test Rides</span>
              <h2>Showroom Test Ride Scheduling</h2>
              <p>
                Submit a validated enquiry with your city and model choice, or schedule directly on KTM India&apos;s official test-ride booking portal.
              </p>
            </article>
          </section>

          <div className="ktm-ed-banner">
            <p>{SITE_IDENTITY.disclaimer}</p>
            <SubpageCtaBar
              primaryLabel="Book Showroom Test Ride"
              enquiryKind="test-ride"
              secondaryHref={OFFICIAL_KTM_LINKS.bookTestRide}
              secondaryLabel="KTM India Booking Portal ↗"
              external
            />
          </div>
        </div>
      </div>
      <FooterSection />
    </ShowroomChrome>
  );
}

