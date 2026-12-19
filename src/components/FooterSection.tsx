"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, OFFICIAL_KTM_LINKS, PLATFORM_ROUTES, SITE_IDENTITY } from "@/data/siteConfig";
import { scrollDirector } from "@/lib/scrollDirector";
import { openEnquiryModal, useShowroomStore } from "@/state/showroomStore";
import { Button } from "@/components/ui/Button";
import "./FooterSection.css";

export function FooterSection() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const footerRef = useRef<HTMLElement | null>(null);
  const rcWrapRef = useRef<HTMLDivElement | null>(null);

  const isTouch = useShowroomStore((s) => s.isTouch);
  const reducedMotion = useShowroomStore((s) => s.reducedMotion);

  const [arrived, setArrived] = useState(false);
  const [wheelieActive, setWheelieActive] = useState(false);
  const [clipPct, setClipPct] = useState(100);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    if (reducedMotion || !isHome) {
      setArrived(true);
      setClipPct(100);
      return;
    }

    let started = false;
    let rafId = 0;

    const runRideIn = () => {
      if (started) return;
      started = true;
      setClipPct(0);
      const startTime = performance.now();
      const durationMs = 2000;

      const step = (now: number) => {
        const tSec = (now - startTime) / 1000;
        const p = Math.min(1, (now - startTime) / durationMs);
        const easedX = 1 - Math.pow(1 - p, 4);

        const wrap = rcWrapRef.current;
        if (wrap) {
          const startX = -window.innerWidth * 0.9;
          const x = startX * (1 - easedX);
          let pitchDeg = 0;
          if (tSec >= 0.85 && tSec <= 1.65) {
            const bT = (tSec - 0.85) / 0.8;
            pitchDeg = 3.0 * Math.sin(bT * Math.PI) * Math.exp(-1.2 * bT);
          }
          wrap.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) rotate(${pitchDeg.toFixed(2)}deg)`;
        }

        setClipPct(Math.min(100, Math.round(easedX * 108)));

        if (p < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setArrived(true);
          setClipPct(100);
        }
      };

      rafId = requestAnimationFrame(step);
    };

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]?.isIntersecting) {
                runRideIn();
                io?.disconnect();
              }
            },
            { threshold: 0.25 }
          )
        : null;
    io?.observe(footer);

    return () => {
      io?.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, isHome]);

  useEffect(() => {
    if (!arrived || reducedMotion) return;
    const wrap = rcWrapRef.current;
    if (!wrap) return;

    if (wheelieActive) {
      wrap.style.transition = "transform 480ms cubic-bezier(0.16, 1, 0.3, 1)";
      wrap.style.transform = "translate3d(0, 0, 0) rotate(-14deg)";
    } else {
      wrap.style.transition = "transform 520ms cubic-bezier(0.34, 1.45, 0.64, 1)";
      wrap.style.transform = "translate3d(0, 0, 0) rotate(0deg)";
    }
  }, [wheelieActive, arrived, reducedMotion]);

  return (
    <footer
      ref={footerRef}
      id="contact"
      data-section-sleep="true"
      data-asleep="false"
      className="ktm-footer on-orange"
      aria-label="KTM Bikeville Footer and Site Directory"
    >
      <div className="ktm-footer-plate">
        <span className="ktm-footer-bolt ktm-footer-bolt--left" aria-hidden="true" />
        <span className="ktm-footer-bolt ktm-footer-bolt--right" aria-hidden="true" />

        <div className="ktm-footer-hero">
          <div className="ktm-footer-copy">
            <div className="ktm-footer-headline-mask">
              <h2
                className="ktm-footer-headline"
                style={{ clipPath: `inset(0 ${Math.max(0, 100 - clipPct)}% 0 0)` }}
              >
                RIDE THE THRILL. OWN THE <span className="ktm-footer-road-chrome">ROAD.</span>
              </h2>
            </div>

            <p className="ktm-footer-sub">
              Explore the complete KTM India catalogue, check transparent city ex-showroom pricing references, or send a showroom test-ride enquiry.
            </p>

            <div className="ktm-footer-cta-row">
              <Button
                label="Book a test ride"
                variant="dark"
                onMouseEnter={() => {
                  if (!isTouch && arrived) setWheelieActive(true);
                }}
                onMouseLeave={() => setWheelieActive(false)}
                onFocus={() => {
                  if (arrived) setWheelieActive(true);
                }}
                onBlur={() => setWheelieActive(false)}
                onClick={() => openEnquiryModal("test-ride", { bikeId: "rc-390" })}
              />
              <Button label="Find Official Dealer" variant="dark" href="/dealers" />
            </div>
          </div>

          <div className="ktm-footer-bike-stage" aria-hidden="true">
            <div ref={rcWrapRef} className="ktm-footer-rc-wrap">
              <img
                src="/media/bikes/350-exc-f-studio.png"
                alt=""
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  filter: "drop-shadow(0 18px 16px rgba(11, 11, 12, 0.45))",
                }}
              />
            </div>
          </div>
        </div>

        <div
          className="ktm-footer-road"
          data-running={wheelieActive && !reducedMotion ? "true" : "false"}
          aria-hidden="true"
        >
          <div className="ktm-footer-road-dashes" />
        </div>

        <div className="ktm-footer-grid">
          <div className="ktm-footer-col">
            <h3>Showroom Sections</h3>
            <ul className="ktm-footer-links">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="ktm-footer-link"
                    onClick={(e) => {
                      if (isHome) {
                        e.preventDefault();
                        scrollDirector.scrollTo(item.id);
                      }
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="ktm-footer-col">
            <h3>KTM India Pages</h3>
            <ul className="ktm-footer-links is-single">
              {PLATFORM_ROUTES.map((route) => (
                <li key={route.href}>
                  <Link href={route.href} className="ktm-footer-link">
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="ktm-footer-col">
            <h3>Official KTM India</h3>
            <ul className="ktm-footer-links is-single">
              <li>
                <a href={OFFICIAL_KTM_LINKS.models} target="_blank" rel="noopener noreferrer" className="ktm-footer-link">
                  Official Models (ktm.com) ↗
                </a>
              </li>
              <li>
                <a href={OFFICIAL_KTM_LINKS.onRoadPrice} target="_blank" rel="noopener noreferrer" className="ktm-footer-link">
                  Official On-Road Calculator ↗
                </a>
              </li>
              <li>
                <a href={OFFICIAL_KTM_LINKS.findDealer} target="_blank" rel="noopener noreferrer" className="ktm-footer-link">
                  Official Dealer Finder ↗
                </a>
              </li>
              <li>
                <a href={OFFICIAL_KTM_LINKS.proXp} target="_blank" rel="noopener noreferrer" className="ktm-footer-link">
                  KTM Pro-XP Portal ↗
                </a>
              </li>
            </ul>
          </div>

          <div className="ktm-footer-col">
            <h3>Enquiries & Scope</h3>
            <p className="ktm-footer-text">{SITE_IDENTITY.city}</p>
            <p className="ktm-footer-text" style={{ marginTop: 8 }}>
              <button
                type="button"
                className="ktm-footer-text-btn"
                onClick={() => openEnquiryModal("contact")}
              >
                Open Showroom Enquiry Desk →
              </button>
            </p>
            <p className="ktm-footer-text" style={{ marginTop: 10, fontSize: 12, opacity: 0.85 }}>
              {SITE_IDENTITY.disclaimer}
            </p>
          </div>
        </div>

        <div className="ktm-footer-bottom">
          <span>
            KTM Bikeville · {SITE_IDENTITY.disclaimer}
          </span>
          <button
            type="button"
            className="ktm-back-top"
            onClick={() => (isHome ? scrollDirector.scrollTo("home") : window.scrollTo({ top: 0, behavior: "smooth" }))}
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
