"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SHOWROOM_BIKES, type BikeId } from "@/data/bikes";
import { NAV_ITEMS, PLATFORM_ROUTES, type SectionId } from "@/data/siteConfig";
import { formatInr } from "@/lib/formatInr";
import { scrollDirector } from "@/lib/scrollDirector";
import { frameState } from "@/state/frameState";
import {
  openBikeWithSlats,
  openEnquiryModal,
  setCartOpen,
  setMobileMenuOpen,
  useShowroomStore,
} from "@/state/showroomStore";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import "./Header.css";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";

  const activeSection = useShowroomStore((s) => s.activeSection);
  const mobileMenuOpen = useShowroomStore((s) => s.mobileMenuOpen);
  const cartItems = useShowroomStore((s) => s.cartItems);
  const configuratorOpen = useShowroomStore((s) => s.configuratorOpen);
  const reelViewerIndex = useShowroomStore((s) => s.reelViewerIndex);

  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [bikesOpen, setBikesOpen] = useState(false);
  const [cartPop, setCartPop] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const activePillRef = useRef<HTMLSpanElement | null>(null);
  const hoverPillRef = useRef<HTMLSpanElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const linkBoxesRef = useRef<Map<SectionId, { left: number; width: number }>>(new Map());
  const leaveTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef(0);
  const prevScrollYRef = useRef(0);
  const prevCartCountRef = useRef(cartItems.length);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileCloseRef = useRef<HTMLDivElement | null>(null);

  const measureNavItems = useCallback(() => {
    const nav = navRef.current;
    if (!nav) return;
    const navRect = nav.getBoundingClientRect();
    const map = new Map<SectionId, { left: number; width: number }>();
    for (const item of NAV_ITEMS) {
      const linkEl = nav.querySelector<HTMLElement>(`[data-nav-id="${item.id}"]`);
      if (linkEl) {
        const rect = linkEl.getBoundingClientRect();
        map.set(item.id, { left: rect.left - navRect.left, width: rect.width });
      }
    }
    linkBoxesRef.current = map;

    if (isHome) {
      const activeBox = map.get(activeSection);
      if (activeBox && activePillRef.current) {
        activePillRef.current.style.width = `${activeBox.width}px`;
        activePillRef.current.style.transform = `translate(${activeBox.left}px, -50%)`;
        activePillRef.current.style.opacity = "1";
      }
    } else if (activePillRef.current) {
      activePillRef.current.style.opacity = "0";
    }
  }, [activeSection, isHome]);

  useEffect(() => {
    measureNavItems();
    window.addEventListener("resize", measureNavItems, { passive: true });
    return () => window.removeEventListener("resize", measureNavItems);
  }, [measureNavItems]);

  useEffect(() => {
    if (!activePillRef.current) return;
    if (!isHome) {
      activePillRef.current.style.opacity = "0";
      return;
    }
    const box = linkBoxesRef.current.get(activeSection);
    if (box) {
      activePillRef.current.style.width = `${box.width}px`;
      activePillRef.current.style.transform = `translate(${box.left}px, -50%)`;
      activePillRef.current.style.opacity = "1";
    }
  }, [activeSection, isHome]);

  useEffect(() => {
    if (cartItems.length !== prevCartCountRef.current) {
      prevCartCountRef.current = cartItems.length;
      setCartPop(true);
      const t = window.setTimeout(() => setCartPop(false), 360);
      return () => window.clearTimeout(t);
    }
  }, [cartItems.length]);

  useEffect(() => {
    prevScrollYRef.current = window.scrollY;
    return scrollDirector.onScroll((y) => {
      const nextCompact = y > 24;
      setCompact((prev) => (prev === nextCompact ? prev : nextCompact));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${frameState.scrollProgress.toFixed(4)})`;
      }

      const goingDown = y > prevScrollYRef.current + 2;
      const goingUp = y < prevScrollYRef.current - 2;
      prevScrollYRef.current = y;

      const hasFocusInside = Boolean(navRef.current && navRef.current.contains(document.activeElement));
      if (
        goingDown &&
        y > 320 &&
        !bikesOpen &&
        !mobileMenuOpen &&
        !hasFocusInside &&
        !scrollDirector.isProgrammaticScrolling()
      ) {
        setHidden(true);
      } else if (goingUp || y <= 320 || scrollDirector.isProgrammaticScrolling()) {
        setHidden(false);
      }
    });
  }, [bikesOpen, mobileMenuOpen]);

  useEffect(() => {
    if (mobileMenuOpen) {
      scrollDirector.lockScroll("mobile-menu");
      requestAnimationFrame(() => {
        const btn = mobileCloseRef.current?.querySelector("button");
        btn?.focus({ preventScroll: true });
      });
    } else {
      scrollDirector.unlockScroll("mobile-menu");
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (bikesOpen) setBikesOpen(false);
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          mobileTriggerRef.current?.focus({ preventScroll: true });
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      scrollDirector.unlockScroll("mobile-menu");
    };
  }, [bikesOpen, mobileMenuOpen]);

  const handleNavClick = (e: React.MouseEvent, id: SectionId) => {
    setBikesOpen(false);
    setMobileMenuOpen(false);
    if (isHome) {
      e.preventDefault();
      scrollDirector.scrollTo(id);
    }
  };

  const handleHoverLink = (id: SectionId | null) => {
    const pill = hoverPillRef.current;
    if (!pill) return;
    if (!id) {
      pill.style.opacity = "0";
      return;
    }
    const box = linkBoxesRef.current.get(id);
    if (box) {
      pill.style.width = `${box.width}px`;
      pill.style.transform = `translate(${box.left}px, -50%)`;
      pill.style.opacity = "1";
    }
  };

  const openDropdown = () => {
    if (leaveTimerRef.current) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    if (!bikesOpen) hoverOpenedAtRef.current = performance.now();
    setBikesOpen(true);
  };

  const scheduleCloseDropdown = () => {
    if (leaveTimerRef.current) window.clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = window.setTimeout(() => setBikesOpen(false), 160);
  };

  const handleSelectBikeFromNav = (bikeId: BikeId, triggerEl: HTMLElement) => {
    setBikesOpen(false);
    setMobileMenuOpen(false);
    if (!isHome) {
      router.push(`/?bike=${encodeURIComponent(bikeId)}#bikes`);
      return;
    }
    openBikeWithSlats(
      bikeId,
      () => scrollDirector.scrollTo("bikes", { immediate: true }),
      { triggerEl }
    );
  };

  const overlayCoversHeader = (isHome && configuratorOpen) || reelViewerIndex !== null;

  return (
    <>
      <header
        className="ktm-header-wrap"
        data-hidden={hidden || overlayCoversHeader ? "true" : "false"}
      >
        <div className="ktm-header-pill" data-compact={compact ? "true" : "false"}>
          <Link href="/" className="ktm-logo" onClick={(e) => isHome && handleNavClick(e, "home")}>
            <span className="ktm-logo-badge">KTM</span>
            <span className="ktm-logo-text">BIKEVILLE</span>
          </Link>

          <nav
            ref={navRef}
            className="ktm-nav-desktop"
            aria-label="Primary showroom navigation"
            onMouseLeave={() => handleHoverLink(null)}
          >
            <span ref={hoverPillRef} className="ktm-nav-hover-pill" aria-hidden="true" style={{ opacity: 0 }} />
            <span ref={activePillRef} className="ktm-nav-active-pill" aria-hidden="true" style={{ opacity: 0 }} />

            {NAV_ITEMS.map((item) => {
              const isBikes = item.id === "bikes";
              const isActive = isHome && activeSection === item.id;
              return (
                <div
                  key={item.id}
                  className="ktm-nav-item-wrap"
                  onMouseEnter={() => {
                    handleHoverLink(item.id);
                    if (isBikes) openDropdown();
                  }}
                  onMouseLeave={() => {
                    if (isBikes) scheduleCloseDropdown();
                  }}
                >
                  <Link
                    href={item.href}
                    data-nav-id={item.id}
                    data-active={isActive ? "true" : "false"}
                    className="ktm-nav-link"
                    aria-current={isActive ? "location" : undefined}
                    onClick={(e) => handleNavClick(e, item.id)}
                  >
                    {item.label}
                  </Link>
                  {isBikes && (
                    <button
                      type="button"
                      className="ktm-nav-caret-btn"
                      aria-label="Toggle KTM India models and configurator dropdown"
                      aria-expanded={bikesOpen}
                      aria-controls="ktm-nav-bikes-menu"
                      onClick={() => {
                        if (performance.now() - hoverOpenedAtRef.current < 380) {
                          setBikesOpen(true);
                          return;
                        }
                        setBikesOpen((o) => !o);
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                        <path
                          d="M2.5 4.5 6 8l3.5-3.5"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              );
            })}
          </nav>

          {bikesOpen && (
            <div
              id="ktm-nav-bikes-menu"
              className="ktm-bikes-dropdown"
              role="region"
              aria-label="KTM Showroom configurators and India directory"
              onMouseEnter={openDropdown}
              onMouseLeave={scheduleCloseDropdown}
            >
              <div className="ktm-bikes-dropdown-header">
                <span className="ktm-bikes-dropdown-title">5 Showroom Showcase Machines</span>
                <span className="ktm-bikes-dropdown-note">Ex-Showroom India Reference</span>
              </div>
              <ul className="ktm-bikes-dropdown-list">
                {SHOWROOM_BIKES.map((bike) => (
                  <li key={bike.id}>
                    <button
                      type="button"
                      className="ktm-bikes-dropdown-item"
                      onClick={(e) => handleSelectBikeFromNav(bike.id, e.currentTarget)}
                    >
                      <span>
                        <span className="ktm-bikes-dropdown-name">{bike.name}</span>
                        <span className="ktm-bikes-dropdown-cat">
                          {bike.segment.toUpperCase()} · {bike.indiaStatus}
                        </span>
                      </span>
                      <span className="ktm-bikes-dropdown-price">{formatInr(bike.priceInr)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="ktm-bikes-dropdown-routes">
                <Link href="/models" className="ktm-dropdown-route-pill" onClick={() => setBikesOpen(false)}>
                  Photographed Lineup (8) →
                </Link>
                <Link href="/compare" className="ktm-dropdown-route-pill" onClick={() => setBikesOpen(false)}>
                  Compare Specs
                </Link>
                <Link href="/pricing" className="ktm-dropdown-route-pill" onClick={() => setBikesOpen(false)}>
                  On-Road Pricing
                </Link>
              </div>
            </div>
          )}

          <div className="ktm-nav-actions">
            <Link
              href="/models"
              className={`ktm-catalog-pill ${pathname.startsWith("/models") ? "is-active" : ""}`}
            >
              Lineup
            </Link>

            <button
              type="button"
              className="ktm-cart-btn"
              aria-label={`Open garage cart (${cartItems.length} saved)`}
              onClick={() => setCartOpen(true)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M3 4h2l2.4 10.4a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.9-1.5L22 7H6.2"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="10" cy="20" r="1.5" fill="currentColor" />
                <circle cx="18" cy="20" r="1.5" fill="currentColor" />
              </svg>
              {cartItems.length > 0 && (
                <span className="ktm-cart-badge" data-pop={cartPop ? "true" : "false"}>
                  {cartItems.length}
                </span>
              )}
            </button>

            <div className="ktm-header-cta-desktop">
              <Button label="Test ride" variant="orange" onClick={() => openEnquiryModal("test-ride")} />
            </div>

            <button
              ref={mobileTriggerRef}
              type="button"
              className="ktm-mobile-menu-btn"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="ktm-mobile-sheet"
              onClick={() => setMobileMenuOpen(true)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="ktm-header-progress" aria-hidden="true">
            <div ref={progressRef} className="ktm-header-progress-fill" />
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          id="ktm-mobile-sheet"
          className="ktm-mobile-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="ktm-mobile-sheet-top">
            <span className="ktm-logo">
              <span className="ktm-logo-badge">KTM</span>
              <span className="ktm-mobile-sheet-brand">BIKEVILLE</span>
            </span>
            <div ref={mobileCloseRef}>
              <IconButton
                job="close"
                tone="dark"
                label="Close navigation menu"
                onClick={() => {
                  setMobileMenuOpen(false);
                  mobileTriggerRef.current?.focus({ preventScroll: true });
                }}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </IconButton>
            </div>
          </div>

          <ul className="ktm-mobile-sheet-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="ktm-mobile-sheet-link"
                  onClick={(e) => handleNavClick(e, item.id)}
                >
                  <span className="ktm-mobile-sheet-num">{item.num}</span>
                  <span className="ktm-mobile-sheet-label">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="ktm-mobile-sheet-bikes">
            <p className="ktm-mobile-sheet-bikes-title">KTM India Platform</p>
            <div className="ktm-mobile-routes-grid">
              {PLATFORM_ROUTES.map((route) => (
                <Link
                  key={route.href}
                  href={route.href}
                  className="ktm-mobile-route-card"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>{route.label}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="ktm-mobile-sheet-bikes">
            <p className="ktm-mobile-sheet-bikes-title">Inspect Showroom Bike</p>
            <div className="ktm-mobile-sheet-bikes-grid">
              {SHOWROOM_BIKES.map((bike) => (
                <button
                  key={bike.id}
                  type="button"
                  className="ktm-mobile-bike-chip"
                  onClick={(e) => handleSelectBikeFromNav(bike.id, e.currentTarget)}
                >
                  <span>{bike.shortName}</span>
                  <span>{formatInr(bike.priceInr)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ktm-mobile-sheet-footer">
            <Button label="Book a test ride" variant="orange" onClick={() => openEnquiryModal("test-ride")} />
          </div>
        </div>
      )}
    </>
  );
}

