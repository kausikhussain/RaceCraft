import * as THREE from "three";
import type { LightingId } from "@/data/bikes";

export interface ShowroomLightingPreset {
  readonly id: LightingId;
  readonly backgroundHex: THREE.Color;
  readonly fogHex: THREE.Color;
  readonly floorHex: THREE.Color;
  readonly ambientColor: THREE.Color;
  readonly ambientIntensity: number;
  readonly keyColor: THREE.Color;
  readonly keyIntensity: number;
  readonly keyPos: THREE.Vector3;
  readonly fillColor: THREE.Color;
  readonly fillIntensity: number;
  readonly accentColor: THREE.Color;
  readonly accentOpacity: number;
}

export const SHOWROOM_LIGHTING_PRESETS: Record<LightingId, ShowroomLightingPreset> = {
  studio: {
    id: "studio",
    backgroundHex: new THREE.Color("#101114"),
    fogHex: new THREE.Color("#101114"),
    floorHex: new THREE.Color("#18191e"),
    ambientColor: new THREE.Color("#f5f3ef"),
    ambientIntensity: 0.95,
    keyColor: new THREE.Color("#ffffff"),
    keyIntensity: 1.55,
    keyPos: new THREE.Vector3(2.2, 4.8, 4.6),
    fillColor: new THREE.Color("#d8dde6"),
    fillIntensity: 0.72,
    accentColor: new THREE.Color("#f7f5f2"),
    accentOpacity: 0.22,
  },
  warm: {
    id: "warm",
    backgroundHex: new THREE.Color("#0d0c0e"),
    fogHex: new THREE.Color("#161113"),
    floorHex: new THREE.Color("#1b1716"),
    ambientColor: new THREE.Color("#8d7988"),
    ambientIntensity: 0.78,
    keyColor: new THREE.Color("#ffbe82"),
    keyIntensity: 1.85,
    keyPos: new THREE.Vector3(5.6, 2.3, 3.2),
    fillColor: new THREE.Color("#4f4b66"),
    fillIntensity: 0.56,
    accentColor: new THREE.Color("#ff6600"),
    accentOpacity: 0.36,
  },
};
