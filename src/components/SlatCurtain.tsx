"use client";

import React from "react";
import { useShowroomStore } from "@/state/showroomStore";

export function SlatCurtain() {
  const slatPhase = useShowroomStore((s) => s.slatPhase);
  if (slatPhase === "idle") return null;

  return (
    <div className="slat-curtain" data-phase={slatPhase} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((idx) => (
        <div
          key={idx}
          className="slat-curtain-pane"
          style={{ transitionDelay: `${idx * 26}ms` }}
        />
      ))}
    </div>
  );
}
