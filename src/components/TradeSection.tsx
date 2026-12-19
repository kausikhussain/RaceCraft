"use client";

import React, { useEffect, useRef, useState } from "react";
import { scrollDirector } from "@/lib/scrollDirector";
import { openEnquiryModal, useShowroomStore } from "@/state/showroomStore";
import { Headline } from "@/components/text/Headline";
import { Paragraph } from "@/components/text/Paragraph";
import { Button } from "@/components/ui/Button";
import "./TradeSection.css";

export function TradeSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const sellBgRef = useRef<HTMLDivElement | null>(null);
  const buyBgRef = useRef<HTMLDivElement | null>(null);

  const isTouch = useShowroomStore((s) => s.isTouch);
  const reducedMotion = useShowroomStore((s) => s.reducedMotion);
  const [splitPct, setSplitPct] = useState(50);

  useEffect(() => {
    if (isTouch || reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    return scrollDirector.onScroll(() => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      if (rect.bottom < 0 || rect.top > vh) return;
      const ratio = (vh - rect.top) / (vh + rect.height) - 0.5;
      const shift = ratio * 34;
      if (sellBgRef.current) {
        sellBgRef.current.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
      }
      if (buyBgRef.current) {
        buyBgRef.current.style.transform = `translate3d(${(-shift).toFixed(1)}px, 0, 0)`;
      }
    });
  }, [isTouch, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (isTouch || reducedMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / Math.max(1, rect.width);
    setSplitPct(rx < 0.5 ? 62 : 38);
  };

  const handlePointerLeave = () => {
    setSplitPct(50);
  };

  const skewOffset = 5;
  const topCut = Math.min(80, splitPct + skewOffset);
  const botCut = Math.max(20, splitPct - skewOffset);

  return (
    <section
      ref={sectionRef}
      id="trade"
      data-section-sleep="true"
      data-asleep="false"
      className="ktm-trade"
      aria-label="Trade in or browse the KTM India range"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="ktm-trade-split">
        <div className="ktm-trade-pane ktm-trade-pane--sell" onClick={() => isTouch && setSplitPct(62)}>
          <div ref={sellBgRef} className="ktm-trade-bg" />
          <div className="ktm-trade-content">
            <span className="ktm-trade-kicker">07 · Exchange & Valuation</span>
            <Headline text="Want to sell your bike?" className="ktm-trade-title" />
            <Paragraph
              text="Share your motorcycle details for a verified dealership trade-in evaluation toward your next KTM India machine."
              className="ktm-trade-copy"
            />
            <div className="ktm-trade-cta-row">
              <Button label="Sell now" variant="orange" onClick={() => openEnquiryModal("trade-sell")} />
              <Button label="Ownership & Exchange Guide" variant="outline-dark" href="/ownership" />
            </div>
          </div>
        </div>

        <div
          className="ktm-trade-pane ktm-trade-pane--buy"
          style={{
            clipPath: `polygon(${topCut}% 0%, 100% 0%, 100% 100%, ${botCut}% 100%)`,
          }}
          onClick={() => isTouch && setSplitPct(38)}
        >
          <div ref={buyBgRef} className="ktm-trade-bg" />
          <div className="ktm-trade-content">
            <span className="ktm-trade-kicker">Verified Active Retail & CBU Lineup</span>
            <Headline text="Looking for a bike?" className="ktm-trade-title" />
            <Paragraph
              text="Enter our architectural showroom or compare verified KTM India Naked, Supersport, Adventure & Enduro machines."
              className="ktm-trade-copy"
            />
            <div className="ktm-trade-cta-row">
              <Button label="Find in Showroom" variant="orange" onClick={() => scrollDirector.scrollTo("bikes")} />
              <Button label="Browse Catalogue" variant="outline-dark" href="/models" />
            </div>
          </div>
        </div>

        <div className="ktm-trade-seam" style={{ left: `${splitPct}%` }} aria-hidden="true" />
      </div>
    </section>
  );
}
