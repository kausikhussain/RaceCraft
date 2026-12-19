# 3D Asset & WebGL Architecture Audit

**Audit Date:** 2026-12-18  
**Policy:** Priority 2 Authentic Photography Inside Architectural 2.5D Three.js Exhibition Spaces (Zero Low-Poly Fake Bikes or Procedural Disassembly).

---

## 1. Decommissioned Synthetic 3D Assets

All fake geometric motorcycles and procedural CAD modules have been permanently deleted and guarded against reintroduction by [scripts/check-catalog.mjs](scripts/check-catalog.mjs):

- **Deleted Binaries:** All `.glb` procedural primitive models in `public/models/`.
- **Deleted Generators & Engines:** `src/three/bikeBuilder.ts`, `src/three/BikeMiniPreview.ts`, and `src/three/EngineeringEngine.ts`.
- **Deleted Synthetic 2D Sprites/Vectors:** Legacy AI-upscaled `bikes.png`, CSS hue/filter "paint config" tricks, and `BikeSilhouetteSvg` vector motorcycles.

---

## 2. Active WebGL Engines & Limitations

| Engine Module | Purpose & Architecture | Lighting / Materials | Known Limitations & Fallback |
|---|---|---|---|
| **Showroom Engine** ([src/three/ShowroomEngine.ts](src/three/ShowroomEngine.ts)) | Dark honed charcoal showroom floor featuring 5 brushed steel architectural bays stacked in wide spread (`desktop`) or staggered 2-row cluster (`< 768px`). Mounts transparent studio PNG cutouts directly on floor reflections (`350-exc-f-studio.png`, `1290-super-adventure-studio.png`) and matte architectural display easels for full photos (`rc-390`, `390-duke`, `390-adventure-r`). | Two coordinated architectural presets ([src/three/lightingLooks.ts](src/three/lightingLooks.ts)): `studio` (`Museum Softbox`) and `warm` (`Amber Showroom Accent`). Uses ACES Filmic tone mapping (`exposure: 1.06`) and exponential fog. | Not a 360° rotatable CAD model; inspection orbit tilts/zooms the real motorcycle exhibition bay (`orbitYaw`, `orbitPitch`, `orbitZoom`). Variant switching swaps real verified photographs (`gallery`) without faking OEM paint recoloring via CSS/shader filters. Falls back cleanly to interactive DOM photographic cards (`.ktm-showroom-fallback`) when WebGL is disabled or fails. |
| **Pavilion Exhibition Engine** ([src/three/GalleryEngine.ts](src/three/GalleryEngine.ts)) | Scroll-linked 66 m curved dark-obsidian pavilion (`Heritage`, `Factory Racing`, `Enduro & Rally`, `India Models`) with satin basalt flooring, structural acoustic bays, 9 illuminated museum wall murals oriented toward the approaching camera, and 4 orange-ring plinth stations (`350 EXC-F`, `1290 Super Adventure`, `1390 / 1290 Super Duke Lineage`, `KTM RC 390`). | Overhead `HemisphereLight`, gentle soft key light, low-glare charcoal floor (`roughness: 0.78`, `metalness: 0.14`), `ACESFilmicToneMapping`. | Wall murals and plinth cutouts remain 2.5D photographic displays; `rc8-r-studio.png` is mounted separately as an editorial wall mural explicitly representing `KTM 1190 RC8 R`, never disguised under an `RC 390` pedestal button. |

---

## 3. Resource Lifecycle & GPU Hygiene

- Both `ShowroomEngine` and `GalleryEngine` implement `dispose()` releasing geometries, materials, cached textures, ResizeObservers, and animation loops.
- `ShowroomSection.tsx` and `GallerySection.tsx` attach `window.addEventListener("pagehide", ...)` in addition to React cleanup hooks and pause RAF loops via `IntersectionObserver` (`setAsleep` / `setActive`) when scrolled off-screen.
- Interactive Product Detail pages (`/models/[slug]`) intentionally replaced `BikeMiniPreview` WebGL stubs with a native high-resolution photographic switcher, `1.35×` zoom inspect toggle, and full-viewport keyboard lightbox (`ModelDetailView.tsx`).
