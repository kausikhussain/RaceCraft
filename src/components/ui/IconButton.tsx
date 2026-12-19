"use client";

import React, { useRef } from "react";
import "./Button.css";

interface IconButtonProps {
  job: "prev" | "next" | "close" | "pause" | "cart" | "menu";
  label: string;
  tone?: "light" | "dark";
  onClick?: () => void;
  ariaExpanded?: boolean;
  ariaPressed?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function IconButton({
  job,
  label,
  tone = "light",
  onClick,
  ariaExpanded,
  ariaPressed,
  className = "",
  children,
}: IconButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.setProperty("--entry-x", `${(rx * 100).toFixed(0)}%`);
    el.style.setProperty("--entry-y", `${(ry * 100).toFixed(0)}%`);
  };

  return (
    <button
      ref={ref}
      type="button"
      data-job={job}
      data-tone={tone}
      aria-label={label}
      aria-expanded={ariaExpanded}
      aria-pressed={ariaPressed}
      className={`ktm-icon-btn ${className}`}
      onPointerEnter={handlePointerEnter}
      onClick={onClick}
    >
      <span className="ktm-icon-btn-fill" aria-hidden="true" />
      <span className="ktm-icon-btn-glyph">{children}</span>
    </button>
  );
}
