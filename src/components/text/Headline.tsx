"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { frameState } from "@/state/frameState";
import { useShowroomStore } from "@/state/showroomStore";
import { watchCue } from "@/lib/watchCue";
import "./Headline.css";

interface HeadlineProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  className?: string;
  hotColor?: string;
  baseColor?: string;
  interactive?: boolean;
  sweepOnReveal?: boolean;
  immediate?: boolean;
}

interface CharMeasure {
  el: HTMLSpanElement;
  narrow: number;
  wide: number;
  even: number;
  open: number;
  lastWdth: number;
  cx: number;
  cy: number;
}

interface WordMeasure {
  el: HTMLSpanElement;
  chars: CharMeasure[];
  isLast: boolean;
}

export function Headline({
  text,
  as: Tag = "h2",
  className = "",
  hotColor = "var(--orange)",
  baseColor = "currentColor",
  interactive = true,
  sweepOnReveal = false,
  immediate = false,
}: HeadlineProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(immediate);
  const isTouch = useShowroomStore((s) => s.isTouch);
  const reducedMotion = useShowroomStore((s) => s.reducedMotion);
  const words = useMemo(() => text.trim().split(/\s+/), [text]);
  const sweepStartRef = useRef<number>(-1);
  const pointerRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    if (immediate) {
      setRevealed(true);
      return;
    }
    const el = rootRef.current;
    if (!el) return;
    return watchCue(
      el,
      () => {
        setRevealed(true);
        if (sweepOnReveal && !isTouch && !reducedMotion) {
          sweepStartRef.current = performance.now();
        }
      },
      () => setRevealed(false)
    );
  }, [immediate, sweepOnReveal, isTouch, reducedMotion]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || isTouch || reducedMotion || !interactive) return;

    const wordEls = Array.from(root.querySelectorAll<HTMLSpanElement>(".ktm-headline-word"));
    if (wordEls.length === 0) return;

    let measured: WordMeasure[] = [];
    let rafId = 0;
    let letterHeight = 64;
    let isHovered = false;
    let disposed = false;

    const measureAll = () => {
      if (disposed) return;
      measured = [];
      for (let wIdx = 0; wIdx < wordEls.length; wIdx++) {
        const wordEl = wordEls[wIdx];
        wordEl.style.minWidth = "";
        const charEls = Array.from(wordEl.querySelectorAll<HTMLSpanElement>(".ktm-headline-char"));
        const isLast = wIdx === wordEls.length - 1;
        const chars: CharMeasure[] = [];

        for (let i = 0; i < charEls.length; i++) {
          const span = charEls[i];
          const restWdth = isLast
            ? 50 + 75 * Math.pow(i / Math.max(1, charEls.length - 1), 1.5)
            : 62;
          span.style.fontVariationSettings = `"wdth" 50, "wght" 900`;
          const narrow = span.offsetWidth;
          span.style.fontVariationSettings = `"wdth" 125, "wght" 900`;
          const wide = span.offsetWidth;
          span.style.fontVariationSettings = `"wdth" ${restWdth.toFixed(1)}, "wght" 900`;
          const evenWidth = span.offsetWidth;
          const rect = span.getBoundingClientRect();
          letterHeight = Math.max(24, rect.height || 48);
          chars.push({
            el: span,
            narrow,
            wide,
            even: evenWidth,
            open: 0,
            lastWdth: restWdth,
            cx: rect.left + rect.width * 0.5,
            cy: rect.top + rect.height * 0.5,
          });
        }

        const totalWidth = chars.reduce((acc, c) => acc + c.even, 0);
        if (totalWidth > 0) {
          wordEl.style.minWidth = `${Math.ceil(totalWidth + 1)}px`;
        }
        measured.push({ el: wordEl, chars, isLast });
      }
    };

    const refreshCenters = () => {
      for (const word of measured) {
        for (const ch of word.chars) {
          const rect = ch.el.getBoundingClientRect();
          ch.cx = rect.left + rect.width * 0.5;
          ch.cy = rect.top + rect.height * 0.5;
        }
      }
    };

    const measureOnce = () => {
      if (!disposed) measureAll();
    };
    measureOnce();
    if (document.fonts?.ready) {
      document.fonts.ready.then(measureOnce);
    }

    let resizeRaf = 0;
    let lastWinW = window.innerWidth;
    const onWinResize = () => {
      if (Math.abs(window.innerWidth - lastWinW) < 2) return;
      lastWinW = window.innerWidth;
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(measureOnce);
    };
    window.addEventListener("resize", onWinResize, { passive: true });

    let lastTime = performance.now();
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const hostSection = root.closest<HTMLElement>("[data-section-sleep]");
      if (hostSection?.dataset.asleep === "true") return;

      const sweepElapsed = sweepStartRef.current > 0 ? (now - sweepStartRef.current) / 1000 : -1;
      const sweepActive = sweepElapsed >= 0 && sweepElapsed <= 1.2;
      if (sweepElapsed > 1.2) sweepStartRef.current = -1;

      const stillEnough = now - frameState.lastScrollAt >= 120;
      const hasAnyOpen = measured.some((w) => w.chars.some((c) => c.open > 0.004));
      if (!stillEnough && !hasAnyOpen && !sweepActive && !isHovered) return;

      if (isHovered || sweepActive) refreshCenters();

      const rootRect = sweepActive ? root.getBoundingClientRect() : null;
      const sweepX = rootRect
        ? rootRect.left + (sweepElapsed / 1.15) * Math.max(100, rootRect.width)
        : -9999;

      const reach = letterHeight * 1.15;

      for (const word of measured) {
        let grow = 0;
        let room = 0;
        for (const ch of word.chars) {
          let goalA = 0;
          if (pointerRef.current.active && isHovered) {
            const dx = ch.cx - pointerRef.current.x;
            const dy = ch.cy - pointerRef.current.y;
            const dist = Math.hypot(dx, dy);
            goalA = Math.exp(-(dist * dist) / (2 * reach * reach));
          }
          let goalB = 0;
          if (sweepActive) {
            const dx = Math.abs(ch.cx - sweepX);
            goalB = Math.exp(-(dx * dx) / (2 * reach * reach));
          }
          const goal = Math.max(goalA, goalB);
          const rate = goal > ch.open ? 15 : 4.5;
          ch.open += (goal - ch.open) * (1 - Math.exp(-rate * dt));
          if (ch.open < 0.001) ch.open = 0;

          grow += ch.open * Math.max(0, ch.wide - ch.even);
          room += (1 - ch.open) * Math.max(0, ch.even - ch.narrow);
        }

        const give = grow > 0 ? Math.min(1, room / grow) : 0;
        const take = room > 0 ? Math.min(1, grow / room) : 0;

        for (let i = 0; i < word.chars.length; i++) {
          const ch = word.chars[i];
          const baseWdth = word.isLast
            ? 50 + 75 * Math.pow(i / Math.max(1, word.chars.length - 1), 1.5)
            : 62;

          const deltaPx =
            ch.open * give * Math.max(0, ch.wide - ch.even) -
            (1 - ch.open) * take * Math.max(0, ch.even - ch.narrow);
          const spanPx = deltaPx >= 0 ? ch.wide - ch.even : ch.even - ch.narrow;
          const spanWdth = deltaPx >= 0 ? 125 - baseWdth : baseWdth - 50;
          const nextWdth =
            spanPx > 0.1
              ? Math.max(50, Math.min(125, baseWdth + (deltaPx / spanPx) * spanWdth))
              : baseWdth;
          const rounded = Math.round(nextWdth * 2) / 2;

          if (Math.abs(rounded - ch.lastWdth) >= 0.5) {
            ch.lastWdth = rounded;
            ch.el.style.fontVariationSettings = `"wdth" ${rounded}, "wght" 900`;
          }

          if (ch.open > 0.08) {
            ch.el.style.setProperty("--char-lean", `${(-5 * ch.open).toFixed(2)}deg`);
            ch.el.style.color = ch.open > 0.3 ? hotColor : baseColor;
          } else {
            ch.el.style.setProperty("--char-lean", "0deg");
            ch.el.style.color = baseColor;
          }
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      isHovered = true;
      pointerRef.current = { active: true, x: e.clientX, y: e.clientY };
    };

    const onPointerLeave = () => {
      isHovered = false;
      pointerRef.current.active = false;
    };

    root.addEventListener("pointermove", onPointerMove, { passive: true });
    root.addEventListener("pointerleave", onPointerLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", onWinResize);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [words, isTouch, reducedMotion, interactive, hotColor, baseColor]);

  const useTouchMode = isTouch || reducedMotion;

  return (
    <Tag
      ref={(node) => {
        rootRef.current = node;
      }}
      className={`ktm-headline ${className}`}
      data-revealed={revealed ? "true" : "false"}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, wIdx) => {
        const isLastWord = wIdx === words.length - 1;
        if (useTouchMode) {
          return (
            <span key={`${word}-${wIdx}`} className="ktm-headline-touch-word" aria-hidden="true">
              <span style={{ transitionDelay: immediate ? "0ms" : revealed ? `${wIdx * 24}ms` : "0ms" }}>{word}</span>
            </span>
          );
        }

        const letters = Array.from(word);
        return (
          <span key={`${word}-${wIdx}`} className="ktm-headline-word" aria-hidden="true">
            {letters.map((char, cIdx) => {
              const globalIdx = wIdx * 3 + cIdx;
              const restWdth = isLastWord
                ? 50 + 75 * Math.pow(cIdx / Math.max(1, letters.length - 1), 1.5)
                : 62;
              return (
                <span
                  key={`${char}-${cIdx}`}
                  className="ktm-headline-char"
                  style={{
                    fontVariationSettings: `"wdth" ${restWdth.toFixed(1)}, "wght" 900`,
                    transitionDelay: immediate ? "0ms" : revealed ? `${globalIdx * 10}ms` : "0ms",
                  }}
                >
                  {char}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
