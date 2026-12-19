"use client";

import React, { useEffect, useRef, useState } from "react";
import { useShowroomStore } from "@/state/showroomStore";
import { watchCue } from "@/lib/watchCue";
import "./Odometer.css";

interface OdometerProps {
  value: string;
  className?: string;
  animateOnMount?: boolean;
}

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

export function Odometer({ value, className = "", animateOnMount = true }: OdometerProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const reducedMotion = useShowroomStore((s) => s.reducedMotion);
  const [settled, setSettled] = useState(!animateOnMount);

  useEffect(() => {
    if (!animateOnMount) {
      setSettled(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    return watchCue(el, () => setSettled(true), () => setSettled(false));
  }, [animateOnMount]);

  const chars = Array.from(value);

  return (
    <span ref={ref} className={`ktm-odometer ${className}`}>
      <span className="sr-only">{value}</span>
      {chars.map((char, idx) => {
        if (!/[0-9]/.test(char)) {
          return (
            <span key={`sep-${idx}-${char}`} aria-hidden="true">
              {char}
            </span>
          );
        }
        const digit = Number(char);
        const offset = settled || reducedMotion ? -digit * 10 : 0;
        return (
          <span key={`dig-${idx}`} className="ktm-odometer-digit" aria-hidden="true">
            <span
              className="ktm-odometer-drum"
              style={{
                transform: `translateY(${offset}%)`,
                transitionDelay: `${idx * 25}ms`,
              }}
            >
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
