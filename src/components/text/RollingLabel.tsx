"use client";

import React from "react";
import "./RollingLabel.css";

interface RollingLabelProps {
  text: string;
  className?: string;
  active?: boolean;
}

export function RollingLabel({ text, className = "", active = false }: RollingLabelProps) {
  const chars = Array.from(text);
  return (
    <span className={`ktm-rolling-label ${className}`} data-active={active ? "true" : "false"}>
      <span className="sr-only">{text}</span>
      {chars.map((char, idx) => (
        <span key={`${char}-${idx}`} className="ktm-rolling-char" aria-hidden="true">
          <span
            className="ktm-rolling-stack"
            style={{ "--roll-delay": `${idx * 12}ms` } as React.CSSProperties}
          >
            <span>{char === " " ? "\u00A0" : char}</span>
            <span>{char === " " ? "\u00A0" : char}</span>
          </span>
        </span>
      ))}
    </span>
  );
}
