"use client";

import React, { useEffect, useRef, useState } from "react";
import { scrollDirector } from "@/lib/scrollDirector";
import { setPreloaderDone, useShowroomStore } from "@/state/showroomStore";
import "./Preloader.css";

interface PreloaderProps {
  onStageSections?: () => void;
}

export function Preloader({ onStageSections }: PreloaderProps) {
  const reducedMotion = useShowroomStore((s) => s.reducedMotion);
  const preloaderDone = useShowroomStore((s) => s.preloaderDone);
  const [fading, setFading] = useState(false);
  const [removed, setRemoved] = useState(false);
  const finishedRef = useRef(false);

  useEffect(() => {
    scrollDirector.lockScroll("preloader");

    const stageId = window.setTimeout(() => {
      onStageSections?.();
      scrollDirector.refreshObservers();
    }, 90);

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setFading(true);
      window.setTimeout(() => {
        scrollDirector.unlockScroll("preloader");
        setPreloaderDone(true);
        scrollDirector.refreshObservers();
        setRemoved(true);
      }, reducedMotion ? 80 : 540);
    };

    if (reducedMotion) {
      const quickTimer = window.setTimeout(finish, 60);
      return () => {
        window.clearTimeout(stageId);
        window.clearTimeout(quickTimer);
        scrollDirector.unlockScroll("preloader");
      };
    }

    // Immediate non-blocking logo reveal (1.15s intro + 0.54s fade = well within 3.2s max cap)
    const revealTimer = window.setTimeout(finish, 1150);
    const hardCapTimer = window.setTimeout(() => {
      finishedRef.current = true;
      scrollDirector.unlockScroll("preloader");
      setPreloaderDone(true);
      scrollDirector.refreshObservers();
      setRemoved(true);
    }, 2800);

    return () => {
      window.clearTimeout(stageId);
      window.clearTimeout(revealTimer);
      window.clearTimeout(hardCapTimer);
      scrollDirector.unlockScroll("preloader");
    };
  }, [onStageSections, reducedMotion]);

  if (removed || preloaderDone) return null;

  return (
    <div
      className="preloader"
      data-fading={fading ? "true" : "false"}
      aria-label="Loading KTM Bikeville showroom"
    >
      <div className="preloader-mark">
        <span className="preloader-plate">KTM</span>
        <span className="preloader-word">BIKEVILLE · INDIA</span>
      </div>
      <div className="preloader-bar" aria-hidden="true">
        <span className="preloader-bar-fill" />
      </div>
    </div>
  );
}
