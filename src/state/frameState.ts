import type { SectionId } from "@/data/siteConfig";

export interface FrameState {
  scrollY: number;
  scrollLimit: number;
  scrollProgress: number;
  scrollVelocity: number;
  lastScrollAt: number;
  activeSection: SectionId;
  galleryTarget: number;
  galleryVelocity: number;
}

export const frameState: FrameState = {
  scrollY: 0,
  scrollLimit: 1,
  scrollProgress: 0,
  scrollVelocity: 0,
  lastScrollAt: 0,
  activeSection: "home",
  galleryTarget: 0,
  galleryVelocity: 0,
};
