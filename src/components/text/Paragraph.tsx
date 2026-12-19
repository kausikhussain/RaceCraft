"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useShowroomStore } from "@/state/showroomStore";
import { watchCue } from "@/lib/watchCue";
import "./Paragraph.css";

interface ParagraphProps {
  text: string;
  className?: string;
  hotColor?: string;
  immediate?: boolean;
}

export function Paragraph({
  text,
  className = "",
  hotColor = "var(--orange)",
  immediate = false,
}: ParagraphProps) {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const [revealed, setRevealed] = useState(immediate);
  const isTouch = useShowroomStore((s) => s.isTouch);
  const reducedMotion = useShowroomStore((s) => s.reducedMotion);
  const words = useMemo(() => text.trim().split(/\s+/), [text]);

  useEffect(() => {
    if (immediate) {
      setRevealed(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    return watchCue(el, () => setRevealed(true), () => setRevealed(false));
  }, [immediate]);

  if (isTouch || reducedMotion || immediate) {
    return (
      <p
        ref={ref}
        className={`ktm-paragraph ${className}`}
        data-touch="true"
        data-revealed={revealed ? "true" : "false"}
      >
        {text}
      </p>
    );
  }

  return (
    <p
      ref={ref}
      className={`ktm-paragraph ${className}`}
      data-revealed={revealed ? "true" : "false"}
      style={{ "--hot-paragraph": hotColor } as React.CSSProperties}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="ktm-paragraph-word"
          aria-hidden="true"
          style={{ transitionDelay: revealed ? `${Math.min(180, idx * 10)}ms` : "0ms" }}
        >
          {word}
        </span>
      ))}
    </p>
  );
}
