"use client";

import React, { useCallback, useState } from "react";
import { Preloader } from "@/components/Preloader";
import { HeroSection } from "@/components/HeroSection";
import { ShowroomSection } from "@/components/ShowroomSection";
import { GallerySection } from "@/components/GallerySection";
import { OffersBand } from "@/components/OffersBand";
import { TypesSection } from "@/components/TypesSection";
import { EngineeringSection } from "@/components/EngineeringSection";
import { RiderBlogsSection } from "@/components/RiderBlogsSection";
import { TradeSection } from "@/components/TradeSection";
import { FooterSection } from "@/components/FooterSection";
import { ShowroomChrome } from "@/components/ShowroomChrome";

export function ShowroomApp() {
  const [staged, setStaged] = useState(false);
  const handleStageSections = useCallback(() => setStaged(true), []);

  return (
    <ShowroomChrome>
      <Preloader onStageSections={handleStageSections} />
      <HeroSection />
      <ShowroomSection />
      <GallerySection />
      <OffersBand />
      <TypesSection />
      <EngineeringSection />
      <RiderBlogsSection />
      <TradeSection />
      <FooterSection />
      {!staged && <div className="sr-only" aria-hidden="true">Staging showroom layers</div>}
    </ShowroomChrome>
  );
}
