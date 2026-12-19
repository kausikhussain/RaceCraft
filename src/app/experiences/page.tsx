import type { Metadata } from "next";
import React from "react";
import { OFFICIAL_KTM_LINKS } from "@/data/siteConfig";
import { ShowroomChrome } from "@/components/ShowroomChrome";
import { Headline } from "@/components/text/Headline";
import { SubpageCtaBar } from "@/components/SubpageCtaBar";
import { FooterSection } from "@/components/FooterSection";
import "@/styles/editorialPages.css";

export const metadata: Metadata = {
  title: "KTM Pro-XP, Track Days & Community Rides",
  description:
    "Explore KTM India Pro-XP asphalt academies, trail schools, and community ride programs via official KTM portals.",
};

export default function ExperiencesPage() {
  return (
    <ShowroomChrome markPreloaderImmediate>
      <div className="page-shell ktm-ed-shell">
        <div className="page-inner">
          <header className="ktm-ed-header">
            <div>
              <p className="ktm-ed-eyebrow">Track · Trail · Tarmac</p>
              <Headline as="h1" text="PRO-XP & COMMUNITY" className="ktm-ed-title" immediate />
              <p className="ktm-ed-lead">
                KTM India Pro-Experience programs unite track-day coaching for RC owners, off-road academies for Adventure and Enduro riders, and weekend group escapes—live schedules are published on ktm.com/en-in.
              </p>
            </div>
            <SubpageCtaBar
              primaryLabel="Enquire About Next Ride"
              enquiryKind="contact"
              secondaryHref={OFFICIAL_KTM_LINKS.proXp}
              secondaryLabel="Official KTM Pro-XP ↗"
              external
            />
          </header>

          <section className="ktm-ed-grid" aria-label="Experience categories">
            <article className="ktm-ed-card">
              <span>01 · Asphalt</span>
              <h2>RC Track Coaching</h2>
              <p>
                Body position, trail braking, and cornering line mastery led by certified trainers for RC 200, RC 390, and Duke riders.
              </p>
            </article>
            <article className="ktm-ed-card">
              <span>02 · Adventure Trails</span>
              <h2>Off-Road & Rally Academy</h2>
              <p>
                Standing posture, rut traction, and switchable Off-Road ABS exercises tailored for 250 Adventure, 390 Adventure R/S/X, and 390 Enduro R.
              </p>
            </article>
            <article className="ktm-ed-card">
              <span>03 · Orange Army</span>
              <h2>City & Mountain Escapes</h2>
              <p>
                Guided weekend rides departing authorized dealerships across Karnataka, Maharashtra, NCR, Tamil Nadu, and Himachal routes.
              </p>
            </article>
          </section>
        </div>
      </div>
      <FooterSection />
    </ShowroomChrome>
  );
}

