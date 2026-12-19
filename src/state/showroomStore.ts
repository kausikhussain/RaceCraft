"use client";

import { useSyncExternalStore } from "react";
import { BIKES_BY_ID, type BikeId } from "@/data/bikes";
import type { SectionId } from "@/data/siteConfig";

export interface CartEntry {
  key: string;
  bikeId: BikeId;
  variantId: string;
  addedAt: number;
}

export type EnquiryKind = "test-ride" | "trade-sell" | "contact" | "price-quote";

export interface ShowroomStoreState {
  preloaderDone: boolean;
  activeSection: SectionId;
  mobileMenuOpen: boolean;
  configuratorOpen: boolean;
  selectedBikeId: BikeId;
  selectedVariantId: string;
  selectedLighting: "studio" | "warm";
  hoveredBikeId: BikeId | null;
  cartItems: readonly CartEntry[];
  cartOpen: boolean;
  recentBikeIds: readonly BikeId[];
  compareSlugs: readonly string[];
  reelViewerIndex: number | null;
  reelTriggerId: string | null;
  enquiryModal: {
    open: boolean;
    kind: EnquiryKind;
    bikeId?: BikeId;
    variantId?: string;
    city?: string;
  };
  slatPhase: "idle" | "in" | "out";
  reducedMotion: boolean;
  isTouch: boolean;
  webglUnavailable: boolean;
}

const CART_STORAGE_KEY = "ktm_bikeville_india_cart_v2";
const CART_STORAGE_VERSION = 2;
const PREFS_STORAGE_KEY = "ktm_bikeville_prefs_v1";

let state: ShowroomStoreState = {
  preloaderDone: false,
  activeSection: "home",
  mobileMenuOpen: false,
  configuratorOpen: false,
  selectedBikeId: "rc-390",
  selectedVariantId: BIKES_BY_ID["rc-390"].defaultVariantId,
  selectedLighting: "studio",
  hoveredBikeId: null,
  cartItems: [],
  cartOpen: false,
  recentBikeIds: [],
  compareSlugs: ["rc-390", "ktm-390-duke"],
  reelViewerIndex: null,
  reelTriggerId: null,
  enquiryModal: {
    open: false,
    kind: "test-ride",
  },
  slatPhase: "idle",
  reducedMotion: false,
  isTouch: false,
  webglUnavailable: false,
};

const listeners = new Set<() => void>();
let lastTriggerEl: HTMLElement | null = null;
let deepEntryToken = 0;
let storageHydrated = false;

function emit() {
  for (const listener of listeners) listener();
}

export function getStoreSnapshot(): ShowroomStoreState {
  return state;
}

export function subscribeStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useShowroomStore<T>(selector: (snapshot: ShowroomStoreState) => T): T {
  const snap = useSyncExternalStore(subscribeStore, getStoreSnapshot, getStoreSnapshot);
  return selector(snap);
}

function setState(patch: Partial<ShowroomStoreState>) {
  state = { ...state, ...patch };
  emit();
}

export function makeCartKey(bikeId: BikeId, variantId: string): string {
  return `${bikeId}::${variantId}`;
}

function saveCart(items: readonly CartEntry[]) {
  try {
    const payload = JSON.stringify({
      version: CART_STORAGE_VERSION,
      items: items.map((item) => ({
        bikeId: item.bikeId,
        variantId: item.variantId,
        addedAt: item.addedAt,
      })),
    });
    window.localStorage.setItem(CART_STORAGE_KEY, payload);
  } catch {
    // Ignore storage block
  }
}

export function hydrateCartFromStorage(): void {
  if (typeof window === "undefined") return;
  storageHydrated = true;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as {
        version?: unknown;
        items?: Array<{ bikeId?: unknown; variantId?: unknown; addedAt?: unknown }>;
      };
      if (parsed && parsed.version === CART_STORAGE_VERSION && Array.isArray(parsed.items)) {
        const seen = new Set<string>();
        const validated: CartEntry[] = [];
        for (const item of parsed.items) {
          if (typeof item?.bikeId === "string" && item.bikeId in BIKES_BY_ID) {
            const bikeId = item.bikeId as BikeId;
            const bike = BIKES_BY_ID[bikeId];
            const variantId =
              typeof item.variantId === "string" && bike.gallery.some((g) => g.id === item.variantId)
                ? item.variantId
                : bike.defaultVariantId;
            const key = makeCartKey(bikeId, variantId);
            if (!seen.has(key)) {
              seen.add(key);
              validated.push({
                key,
                bikeId,
                variantId,
                addedAt: typeof item.addedAt === "number" ? item.addedAt : Date.now(),
              });
            }
          }
        }
        setState({ cartItems: validated });
      }
    }
  } catch {
    try {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Ignore secondary cleanup error
    }
  }

  try {
    const rawPrefs = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (rawPrefs) {
      const parsedPrefs = JSON.parse(rawPrefs) as {
        recentBikeIds?: unknown;
        compareSlugs?: unknown;
      };
      const nextRecent: BikeId[] = Array.isArray(parsedPrefs.recentBikeIds)
        ? parsedPrefs.recentBikeIds
            .filter((id): id is BikeId => typeof id === "string" && id in BIKES_BY_ID)
            .slice(0, 4)
        : [];
      const nextCompare: string[] = Array.isArray(parsedPrefs.compareSlugs)
        ? parsedPrefs.compareSlugs
            .filter((s): s is string => typeof s === "string" && s in BIKES_BY_ID)
            .slice(0, 3)
        : [];
      if (nextRecent.length > 0 || nextCompare.length >= 2) {
        setState({
          ...(nextRecent.length > 0 ? { recentBikeIds: nextRecent } : {}),
          ...(nextCompare.length >= 2 ? { compareSlugs: nextCompare } : {}),
        });
      }
    }
  } catch {
    // Ignore preference restore error
  }
}

function ensureStorageHydrated() {
  if (!storageHydrated && typeof window !== "undefined") {
    hydrateCartFromStorage();
  }
}

function savePrefs(recentBikeIds: readonly BikeId[], compareSlugs: readonly string[]) {
  try {
    window.localStorage.setItem(
      PREFS_STORAGE_KEY,
      JSON.stringify({ recentBikeIds, compareSlugs })
    );
  } catch {
    // Ignore storage block
  }
}

export function recordViewedBike(bikeId: BikeId) {
  if (!(bikeId in BIKES_BY_ID)) return;
  ensureStorageHydrated();
  const next = [bikeId, ...state.recentBikeIds.filter((id) => id !== bikeId)].slice(0, 4);
  if (
    next.length === state.recentBikeIds.length &&
    next.every((id, idx) => id === state.recentBikeIds[idx])
  ) {
    return;
  }
  setState({ recentBikeIds: next });
  savePrefs(next, state.compareSlugs);
}

export function toggleCompareSlug(slug: string) {
  if (!(slug in BIKES_BY_ID)) return;
  ensureStorageHydrated();
  const exists = state.compareSlugs.includes(slug);
  const next = exists
    ? state.compareSlugs.filter((item) => item !== slug)
    : state.compareSlugs.length >= 3
      ? [...state.compareSlugs.slice(1), slug]
      : [...state.compareSlugs, slug];
  setState({ compareSlugs: next });
  savePrefs(state.recentBikeIds, next);
}

export function setCompareSlugs(slugs: readonly string[]) {
  ensureStorageHydrated();
  const valid = Array.from(new Set(slugs.filter((s) => s in BIKES_BY_ID))).slice(0, 3);
  setState({ compareSlugs: valid });
  savePrefs(state.recentBikeIds, valid);
}

export function setEnvironmentFlags(flags: { reducedMotion: boolean; isTouch: boolean }) {
  setState(flags);
}

export function setPreloaderDone(done: boolean) {
  if (state.preloaderDone === done) return;
  setState({ preloaderDone: done });
}

export function setActiveSection(section: SectionId) {
  if (state.activeSection === section) return;
  setState({ activeSection: section });
}

export function setMobileMenuOpen(open: boolean) {
  setState({ mobileMenuOpen: open });
}

export function setHoveredBikeId(bikeId: BikeId | null) {
  if (state.hoveredBikeId === bikeId) return;
  setState({ hoveredBikeId: bikeId });
}

export function setWebglUnavailable(unavailable: boolean) {
  setState({ webglUnavailable: unavailable });
}

export function syncConfiguratorUrl(
  open: boolean,
  bikeId: BikeId,
  variantId: string,
  lighting: "studio" | "warm",
  pushHistory = false
) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (open) {
    url.searchParams.set("bike", bikeId);
    url.searchParams.set("view", variantId);
    url.searchParams.set("lighting", lighting);
  } else {
    url.searchParams.delete("bike");
    url.searchParams.delete("view");
    url.searchParams.delete("lighting");
  }
  try {
    if (pushHistory) {
      window.history.pushState({ configuratorOpen: open, bikeId }, "", url);
    } else {
      window.history.replaceState({ configuratorOpen: open, bikeId }, "", url);
    }
  } catch {
    // Ignore history API restrictions
  }
}

export function openBikeConfiguratorDirect(
  bikeId: BikeId,
  options?: {
    variantId?: string;
    lighting?: "studio" | "warm";
    triggerEl?: HTMLElement | null;
    pushHistory?: boolean;
  }
) {
  const bike = BIKES_BY_ID[bikeId];
  if (!bike) return;
  const variantId =
    options?.variantId && bike.gallery.some((g) => g.id === options.variantId)
      ? options.variantId
      : bike.defaultVariantId;
  const lighting = options?.lighting ?? "studio";
  if (options?.triggerEl) {
    lastTriggerEl = options.triggerEl;
  } else if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
    lastTriggerEl = document.activeElement;
  }
  const nextRecent = [bikeId, ...state.recentBikeIds.filter((id) => id !== bikeId)].slice(0, 4);
  setState({
    configuratorOpen: true,
    selectedBikeId: bikeId,
    selectedVariantId: variantId,
    selectedLighting: lighting,
    hoveredBikeId: null,
    cartOpen: false,
    mobileMenuOpen: false,
    reelViewerIndex: null,
    recentBikeIds: nextRecent,
  });
  savePrefs(nextRecent, state.compareSlugs);
  syncConfiguratorUrl(true, bikeId, variantId, lighting, options?.pushHistory ?? true);
}

export async function openBikeWithSlats(
  bikeId: BikeId,
  scrollToBikesSection: () => void,
  options?: {
    variantId?: string;
    lighting?: "studio" | "warm";
    triggerEl?: HTMLElement | null;
  }
) {
  const token = ++deepEntryToken;
  if (options?.triggerEl) {
    lastTriggerEl = options.triggerEl;
  } else if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
    lastTriggerEl = document.activeElement;
  }

  if (state.reducedMotion) {
    scrollToBikesSection();
    openBikeConfiguratorDirect(bikeId, { ...options, triggerEl: lastTriggerEl });
    return;
  }

  setState({
    slatPhase: "in",
    cartOpen: false,
    mobileMenuOpen: false,
    reelViewerIndex: null,
  });

  await new Promise((r) => setTimeout(r, 420));
  if (token !== deepEntryToken) return;

  scrollToBikesSection();
  openBikeConfiguratorDirect(bikeId, {
    ...options,
    triggerEl: lastTriggerEl,
  });

  setState({ slatPhase: "out" });
  await new Promise((r) => setTimeout(r, 420));
  if (token !== deepEntryToken) return;
  setState({ slatPhase: "idle" });
}

export function closeBikeConfigurator(options?: { skipHistory?: boolean }) {
  if (!state.configuratorOpen) return;
  setState({
    configuratorOpen: false,
    hoveredBikeId: null,
  });
  if (!options?.skipHistory) {
    syncConfiguratorUrl(false, state.selectedBikeId, state.selectedVariantId, state.selectedLighting, false);
  }
  requestAnimationFrame(() => {
    lastTriggerEl?.focus({ preventScroll: true });
    lastTriggerEl = null;
  });
}

export function setSelectedVariant(variantId: string) {
  const bike = BIKES_BY_ID[state.selectedBikeId];
  if (!bike || !bike.gallery.some((g) => g.id === variantId)) return;
  setState({ selectedVariantId: variantId });
  if (state.configuratorOpen) {
    syncConfiguratorUrl(true, state.selectedBikeId, variantId, state.selectedLighting, false);
  }
}

export function setSelectedLighting(lighting: "studio" | "warm") {
  setState({ selectedLighting: lighting });
  if (state.configuratorOpen) {
    syncConfiguratorUrl(true, state.selectedBikeId, state.selectedVariantId, lighting, false);
  }
}

export function addToCart(bikeId: BikeId, variantId: string): boolean {
  const key = makeCartKey(bikeId, variantId);
  if (state.cartItems.some((c) => c.key === key)) return false;
  const next: CartEntry[] = [...state.cartItems, { key, bikeId, variantId, addedAt: Date.now() }];
  setState({ cartItems: next });
  saveCart(next);
  return true;
}

export function removeFromCart(key: string) {
  const next = state.cartItems.filter((c) => c.key !== key);
  setState({ cartItems: next });
  saveCart(next);
}

export function setCartOpen(open: boolean) {
  setState({
    cartOpen: open,
    mobileMenuOpen: open ? false : state.mobileMenuOpen,
  });
}

export function openReelViewer(index: number, triggerId?: string) {
  setState({
    reelViewerIndex: index,
    reelTriggerId: triggerId ?? state.reelTriggerId,
    mobileMenuOpen: false,
    cartOpen: false,
  });
}

export function closeReelViewer() {
  const trig = state.reelTriggerId;
  setState({ reelViewerIndex: null, reelTriggerId: null });
  if (trig) {
    requestAnimationFrame(() => {
      document.getElementById(trig)?.focus({ preventScroll: true });
    });
  }
}

export function openEnquiryModal(
  kind: EnquiryKind,
  opts?: { bikeId?: BikeId; variantId?: string; city?: string }
) {
  setState({
    mobileMenuOpen: false,
    cartOpen: false,
    enquiryModal: {
      open: true,
      kind,
      bikeId: opts?.bikeId ?? state.selectedBikeId,
      variantId: opts?.variantId ?? state.selectedVariantId,
      city: opts?.city,
    },
  });
}

export function closeEnquiryModal() {
  setState({
    enquiryModal: { ...state.enquiryModal, open: false },
  });
}
