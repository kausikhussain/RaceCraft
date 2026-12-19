"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { RollingLabel } from "@/components/text/RollingLabel";
import { useShowroomStore } from "@/state/showroomStore";
import "./Button.css";

interface ButtonProps {
  label: string;
  variant?: "orange" | "dark" | "outline-dark";
  halo?: boolean;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  href?: string;
  external?: boolean;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  id?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

function ArrowSvg() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 8h10M9.5 4.5 13 8l-3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Button({
  label,
  variant = "orange",
  halo = false,
  onClick,
  href,
  external = false,
  type = "button",
  disabled = false,
  className = "",
  ariaLabel,
  id,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
}: ButtonProps) {
  const elRef = useRef<HTMLElement | null>(null);
  const discRef = useRef<HTMLSpanElement | null>(null);
  const isTouch = useShowroomStore((s) => s.isTouch);
  const reducedMotion = useShowroomStore((s) => s.reducedMotion);
  const [ripple, setRipple] = useState<{ id: number; x: number; y: number } | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (isTouch || reducedMotion || e.pointerType !== "mouse" || disabled) return;
    const el = elRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width * 0.5);
    const dy = e.clientY - (rect.top + rect.height * 0.5);
    const mx = Math.max(-8, Math.min(8, dx * 0.2));
    const my = Math.max(-8, Math.min(8, dy * 0.2));
    el.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
    if (discRef.current) {
      discRef.current.style.transform = `translate3d(${(mx * 0.3).toFixed(1)}px, ${(my * 0.3).toFixed(1)}px, 0)`;
    }
  };

  const handlePointerLeave = () => {
    if (elRef.current) elRef.current.style.transform = "";
    if (discRef.current) discRef.current.style.transform = "";
    onMouseLeave?.();
  };

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (!reducedMotion && elRef.current) {
      const rect = elRef.current.getBoundingClientRect();
      setRipple({
        id: Date.now(),
        x: e.clientX ? e.clientX - rect.left : rect.width * 0.5,
        y: e.clientY ? e.clientY - rect.top : rect.height * 0.5,
      });
    }
    onClick?.(e);
  };

  const classes = `ktm-btn ktm-btn--${variant} ktm-rolling-trigger ${halo ? "ktm-btn--halo" : ""} ${className}`;
  const inner = (
    <>
      <span className="ktm-btn-flood" aria-hidden="true" />
      <RollingLabel text={label} />
      <span ref={discRef} className="ktm-btn-disc" aria-hidden="true">
        <span className="ktm-btn-arrow-pair">
          <ArrowSvg />
          <ArrowSvg />
        </span>
      </span>
      {ripple && (
        <span
          key={ripple.id}
          className="ktm-btn-ripple"
          style={{ left: ripple.x, top: ripple.y }}
          aria-hidden="true"
        />
      )}
    </>
  );

  if (href) {
    if (external) {
      return (
        <a
          ref={(n) => {
            elRef.current = n;
          }}
          id={id}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel ?? label}
          className={classes}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onMouseEnter={onMouseEnter}
          onFocus={onFocus}
          onBlur={onBlur}
          onClick={handleClick}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link
        ref={(n) => {
          elRef.current = n;
        }}
        id={id}
        href={href}
        aria-label={ariaLabel ?? label}
        className={classes}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onMouseEnter={onMouseEnter}
        onFocus={onFocus}
        onBlur={onBlur}
        onClick={handleClick}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      ref={(n) => {
        elRef.current = n;
      }}
      id={id}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel ?? label}
      className={classes}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onMouseEnter={onMouseEnter}
      onFocus={onFocus}
      onBlur={onBlur}
      onClick={handleClick}
    >
      {inner}
    </button>
  );
}
