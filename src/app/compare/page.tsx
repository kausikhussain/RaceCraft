import type { Metadata } from "next";
import React from "react";
import { ShowroomChrome } from "@/components/ShowroomChrome";
import { CompareView } from "@/components/CompareView";
import { FooterSection } from "@/components/FooterSection";

export const metadata: Metadata = {
  title: "Compare KTM India Motorcycles",
  description:
    "Compare KTM Duke, RC Supersport, Adventure, and Enduro R specifications side-by-side with honest unpublished field labeling.",
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ left?: string; right?: string; third?: string }>;
}) {
  const params = await searchParams;
  return (
    <ShowroomChrome markPreloaderImmediate>
      <CompareView
        initialLeft={params.left}
        initialRight={params.right}
        initialThird={params.third}
      />
      <FooterSection />
    </ShowroomChrome>
  );
}
