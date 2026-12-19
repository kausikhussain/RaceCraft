"use client";

import { getStoreSnapshot, subscribeStore } from "@/state/showroomStore";

export function watchCue(
  element: HTMLElement,
  play: () => void,
  onReset?: () => void
): () => void {
  if (typeof window === "undefined") return () => {};

  const host = element.closest<HTMLElement>("[data-cue-host]");
  let due = host ? host.dataset.cueActive === "true" : true;
  let seen = false;
  let stopped = false;

  const check = () => {
    if (stopped) return;
    const { preloaderDone, reducedMotion } = getStoreSnapshot();
    if (reducedMotion) {
      play();
      stopped = true;
      return;
    }
    if (!due || !seen || !preloaderDone) return;
    due = false;
    if (!host) {
      stopped = true;
      io?.disconnect();
    }
    play();
  };

  const io =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                seen = true;
                check();
              }
            }
          },
          { threshold: 0.08 }
        )
      : null;

  io?.observe(element);
  if (!io) seen = true;

  let mo: MutationObserver | null = null;
  if (host) {
    mo = new MutationObserver(() => {
      const active = host.dataset.cueActive === "true";
      if (active) {
        due = true;
        check();
      } else {
        due = false;
        onReset?.();
      }
    });
    mo.observe(host, {
      attributes: true,
      attributeFilter: ["data-cue-active"],
    });
  }

  const unsubStore = subscribeStore(() => {
    check();
  });

  requestAnimationFrame(check);

  return () => {
    stopped = true;
    io?.disconnect();
    mo?.disconnect();
    unsubStore();
  };
}
