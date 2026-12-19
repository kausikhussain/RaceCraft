"use client";

import React, { useEffect } from "react";
import { scrollDirector } from "@/lib/scrollDirector";
import {
  hydrateCartFromStorage,
  setEnvironmentFlags,
  setPreloaderDone,
} from "@/state/showroomStore";
import { Header } from "@/components/Header";
import { SlatCurtain } from "@/components/SlatCurtain";
import { CartDrawer } from "@/components/CartDrawer";
import { ReelViewer } from "@/components/ReelViewer";
import { EnquiryModal } from "@/components/EnquiryModal";

export function ShowroomChrome({
  children,
  markPreloaderImmediate = false,
}: {
  children: React.ReactNode;
  markPreloaderImmediate?: boolean;
}) {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch =
      window.matchMedia("(hover: none)").matches ||
      navigator.maxTouchPoints > 0 ||
      "ontouchstart" in window;

    setEnvironmentFlags({ reducedMotion, isTouch });
    hydrateCartFromStorage();
    scrollDirector.init({ isTouch, reducedMotion });
    if (markPreloaderImmediate) {
      setPreloaderDone(true);
    }

    return () => {
      scrollDirector.dispose();
    };
  }, [markPreloaderImmediate]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Header />
      <SlatCurtain />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <CartDrawer />
      <ReelViewer />
      <EnquiryModal />
    </>
  );
}
