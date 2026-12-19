import type { Metadata } from "next";
import React from "react";
import { ShowroomChrome } from "@/components/ShowroomChrome";
import { PricingView } from "@/components/PricingView";
import { FooterSection } from "@/components/FooterSection";

export const metadata: Metadata = {
  title: "KTM India Pricing & On-Road Discovery",
  description:
    "Check verified KTM India ex-showroom reference baselines by city and state without fabricated RTO calculations.",
};

export default function PricingPage() {
  return (
    <ShowroomChrome markPreloaderImmediate>
      <PricingView />
      <FooterSection />
    </ShowroomChrome>
  );
}
