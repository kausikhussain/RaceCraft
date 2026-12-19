import type { Metadata } from "next";
import { notFound } from "next/navigation";
import React from "react";
import { KTM_INDIA_CATALOG } from "@/data/bikes";
import { formatInr } from "@/lib/formatInr";
import { ShowroomChrome } from "@/components/ShowroomChrome";
import { ModelDetailView } from "@/components/ModelDetailView";
import { FooterSection } from "@/components/FooterSection";

export function generateStaticParams() {
  return KTM_INDIA_CATALOG.map((bike) => ({ slug: bike.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bike = KTM_INDIA_CATALOG.find((b) => b.slug === slug);
  if (!bike) return { title: "Model Not Found" };

  return {
    title: `${bike.name} — Price (${formatInr(bike.priceInr)}) & Specs`,
    description: `${bike.name} India details: ${bike.engine}, ${bike.power}, ${bike.torque}. ${bike.tagline}`,
  };
}

export default async function ModelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bike = KTM_INDIA_CATALOG.find((b) => b.slug === slug);
  if (!bike) notFound();

  return (
    <ShowroomChrome markPreloaderImmediate>
      <ModelDetailView bike={bike} />
      <FooterSection />
    </ShowroomChrome>
  );
}
