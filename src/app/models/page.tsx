import type { Metadata } from "next";
import React from "react";
import { ShowroomChrome } from "@/components/ShowroomChrome";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { FooterSection } from "@/components/FooterSection";

export const metadata: Metadata = {
  title: "KTM India Motorcycle Collection & Spec Directory",
  description:
    "Browse, filter, and compare all verified KTM India Duke Naked, RC Supersport, Adventure Travel, Enduro R, and CBU flagship models.",
};

export default function ModelsPage() {
  return (
    <ShowroomChrome markPreloaderImmediate>
      <CatalogBrowser />
      <FooterSection />
    </ShowroomChrome>
  );
}
