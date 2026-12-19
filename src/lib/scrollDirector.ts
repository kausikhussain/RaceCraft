"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { NAV_ITEMS, type SectionId } from "@/data/siteConfig";
import { frameState } from "@/state/frameState";
import { setActiveSection } from "@/state/showroomStore";

gsap.registerPlugin(ScrollTrigger);

interface SectionOffset {
  id: SectionId;
  top: number;
}

class ScrollDirector {
  private lenis: Lenis | null = null;
  private tickerCb: ((time: number) => void) | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private sleepObserver: IntersectionObserver | null = null;
  private sectionOffsets: SectionOffset[] = [];
  private scrollListeners = new Set<(y: number, velocity: number) => void>();
  private programmaticUntil = 0;
  private lockTokens = new Set<string>();
  private initialized = false;
  private isTouch = false;
  private reducedMotion = false;

  init(options: { isTouch: boolean; reducedMotion: boolean }) {
    if (this.initialized || typeof window === "undefined") return;
    this.initialized = true;
    this.isTouch = options.isTouch;
    this.reducedMotion = options.reducedMotion;

    gsap.ticker.lagSmoothing(0);

    if (!this.isTouch && !this.reducedMotion) {
      this.lenis = new Lenis({
        lerp: 0.11,
        smoothWheel: true,
        wheelMultiplier: 1,
      });

      this.lenis.on("scroll", ({ scroll, limit, velocity }) => {
        this.updateMetrics(scroll, limit || 1, velocity);
        ScrollTrigger.update();
      });

      this.tickerCb = (time: number) => {
        this.lenis?.raf(time * 1000);
      };
      gsap.ticker.add(this.tickerCb);
    } else {
      window.addEventListener("scroll", this.handleNativeScroll, { passive: true });
    }

    this.setupSectionSleepObserver();
    this.measureSections();

    window.addEventListener("resize", this.measureSections, { passive: true });
    if ("ResizeObserver" in window) {
      this.resizeObserver = new ResizeObserver(() => {
        this.measureSections();
      });
      this.resizeObserver.observe(document.body);
    }

    this.updateMetrics(
      window.scrollY,
      Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
      0
    );
  }

  private handleNativeScroll = () => {
    const y = window.scrollY;
    const prev = frameState.scrollY;
    const limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const vel = (y - prev) * 0.5;
    this.updateMetrics(y, limit, vel);
    ScrollTrigger.update();
  };

  private updateMetrics(y: number, limit: number, velocity: number) {
    frameState.scrollY = y;
    frameState.scrollLimit = Math.max(1, limit);
    frameState.scrollProgress = Math.max(0, Math.min(1, y / frameState.scrollLimit));
    frameState.scrollVelocity = velocity;
    frameState.lastScrollAt = performance.now();

    const active = this.computeActiveSection(y);
    if (active !== frameState.activeSection) {
      frameState.activeSection = active;
      setActiveSection(active);
    }

    for (const cb of this.scrollListeners) {
      cb(y, velocity);
    }
  }

  private computeActiveSection(y: number): SectionId {
    if (this.sectionOffsets.length === 0) return "home";
    const vh = window.innerHeight || 900;
    const threshold = y + vh * 0.45;
    const atBottom = y + vh >= document.documentElement.scrollHeight - 24;
    if (atBottom) {
      return this.sectionOffsets[this.sectionOffsets.length - 1].id;
    }

    let current: SectionId = this.sectionOffsets[0].id;
    for (const entry of this.sectionOffsets) {
      if (entry.top <= threshold) {
        current = entry.id;
      } else {
        break;
      }
    }
    return current;
  }

  measureSections = () => {
    if (typeof document === "undefined") return;
    const next: SectionOffset[] = [];
    const scrollY = window.scrollY;
    for (const item of NAV_ITEMS) {
      const el = document.getElementById(item.id);
      if (el) {
        const rect = el.getBoundingClientRect();
        next.push({ id: item.id, top: rect.top + scrollY });
      }
    }
    this.sectionOffsets = next;
  };

  private setupSectionSleepObserver() {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-section-sleep]"));
    this.sleepObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          el.dataset.asleep = entry.isIntersecting ? "false" : "true";
        }
      },
      { rootMargin: "10% 0px 10% 0px", threshold: 0 }
    );
    for (const el of targets) {
      this.sleepObserver.observe(el);
    }
  }

  refreshObservers() {
    this.sleepObserver?.disconnect();
    this.setupSectionSleepObserver();
    this.measureSections();
    ScrollTrigger.refresh();
  }

  onScroll(cb: (y: number, velocity: number) => void): () => void {
    this.scrollListeners.add(cb);
    return () => {
      this.scrollListeners.delete(cb);
    };
  }

  lockScroll(token: string) {
    this.lockTokens.add(token);
    if (typeof document !== "undefined") {
      document.documentElement.classList.add("scroll-locked");
      document.body.classList.add("scroll-locked");
    }
    this.lenis?.stop();
  }

  unlockScroll(token: string) {
    this.lockTokens.delete(token);
    if (this.lockTokens.size === 0) {
      if (typeof document !== "undefined") {
        document.documentElement.classList.remove("scroll-locked");
        document.body.classList.remove("scroll-locked");
      }
      this.lenis?.start();
    }
  }

  isProgrammaticScrolling(): boolean {
    return performance.now() < this.programmaticUntil;
  }

  scrollTo(
    target: SectionId | number | HTMLElement,
    options?: { duration?: number; immediate?: boolean; offset?: number }
  ) {
    if (typeof window === "undefined") return;
    const duration = this.reducedMotion ? 0 : (options?.duration ?? 1.4);
    const immediate = options?.immediate ?? this.reducedMotion;
    const offset = options?.offset ?? 0;

    let destY = 0;
    if (typeof target === "number") {
      destY = target + offset;
    } else if (typeof target === "string") {
      const el = document.getElementById(target);
      if (!el) return;
      destY = el.getBoundingClientRect().top + window.scrollY + offset;
    } else {
      destY = target.getBoundingClientRect().top + window.scrollY + offset;
    }

    this.programmaticUntil = performance.now() + 1700;

    if (this.lenis && !immediate) {
      this.lenis.scrollTo(destY, {
        duration,
        easing: (t) => 1 - Math.pow(1 - t, 4),
      });
    } else if (immediate) {
      if (this.lenis) {
        this.lenis.scrollTo(destY, { immediate: true });
      } else {
        window.scrollTo({ top: destY, behavior: "auto" });
      }
    } else {
      window.scrollTo({ top: destY, behavior: "smooth" });
    }
  }

  dispose() {
    if (!this.initialized) return;
    this.initialized = false;
    if (this.tickerCb) {
      gsap.ticker.remove(this.tickerCb);
      this.tickerCb = null;
    }
    this.lenis?.destroy();
    this.lenis = null;
    if (typeof window !== "undefined") {
      window.removeEventListener("scroll", this.handleNativeScroll);
      window.removeEventListener("resize", this.measureSections);
    }
    this.resizeObserver?.disconnect();
    this.sleepObserver?.disconnect();
    this.scrollListeners.clear();
  }
}

export const scrollDirector = new ScrollDirector();
