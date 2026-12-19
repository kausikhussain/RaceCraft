"use client";

import React from "react";
import { openEnquiryModal, type EnquiryKind } from "@/state/showroomStore";
import { Button } from "@/components/ui/Button";

export function SubpageCtaBar({
  primaryLabel,
  enquiryKind,
  secondaryHref,
  secondaryLabel,
  external = false,
}: {
  primaryLabel: string;
  enquiryKind: EnquiryKind;
  secondaryHref: string;
  secondaryLabel: string;
  external?: boolean;
}) {
  return (
    <div className="ktm-ed-cta-bar">
      <Button
        label={primaryLabel}
        variant="orange"
        onClick={() => openEnquiryModal(enquiryKind)}
      />
      <Button
        label={secondaryLabel}
        variant="outline-dark"
        href={secondaryHref}
        external={external}
      />
    </div>
  );
}
