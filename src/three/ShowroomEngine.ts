import * as THREE from "three";
import { BIKES_BY_ID, SHOWROOM_BIKES, type BikeId, type LightingId } from "@/data/bikes";
import { SHOWROOM_LIGHTING_PRESETS } from "./lightingLooks";

export interface ProjectedSlot {
  bikeId: BikeId;
  x: number;
  y: number;
  visible: boolean;
}

export interface ShowroomCallbacks {
  onProjectedSlots?: (slots: ProjectedSlot[]) => void;
  onWebglError?: () => void;
}

interface ExhibitionBay {
  bikeId: BikeId;
  variantSrc: string;
  isCutout: boolean;
  basePos: THREE.Vector3;
  baseYaw: number;
  group: THREE.Group;
  frameMesh: THREE.Mesh;
  frameMat: THREE.MeshBasicMaterial;
  backingMesh: THREE.Mesh;
  borderLine: THREE.LineLoop;
  borderMat: THREE.LineBasicMaterial;
  reflMesh: THREE.Mesh;
  reflMat: THREE.MeshBasicMaterial;
  plinthRingMat: THREE.MeshBasicMaterial;
  hoverAmount: number;
  arrivalProgress: number;
  arrivalDelay: number;
}

function makeFloorGridTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#17181c";
  ctx.fillRect(0, 0, 512, 512);
  // Fine architectural honed-concrete expansion seams
  ctx.strokeStyle = "rgba(247, 245, 242, 0.04)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNumeralTexture(numeral: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 1024, 512);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 280px 'Saira Variable', Saira, system-ui, sans-serif";
  ctx.fillStyle = "rgba(247, 245, 242, 0.11)";
  ctx.fillText(numeral, 512, 260);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeContactShadowTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 64, 14, 128, 64, 118);
  grad.addColorStop(0, "rgba(0,0,0,0.88)");
  grad.addColorStop(0.6, "rgba(0,0,0,0.4)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  return new THREE.CanvasTexture(c);
}

export class ShowroomEngine {
  private container: HTMLElement;
  private callbacks: ShowroomCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;

  private bays: ExhibitionBay[] = [];
  private bayById = new Map<BikeId, ExhibitionBay>();
  private extraBay: ExhibitionBay | null = null;
  private textureCache = new Map<string, THREE.Texture>();
  private pendingTexCallbacks = new Map<string, Array<(tex: THREE.Texture) => void>>();
  private loader = new THREE.TextureLoader();

  private ambientLight!: THREE.AmbientLight;
  private keyLight!: THREE.DirectionalLight;
  private fillLight!: THREE.DirectionalLight;
  private floorMesh!: THREE.Mesh;
  private floorMat!: THREE.MeshStandardMaterial;
  private accentRibs: THREE.MeshBasicMaterial[] = [];
  private dustPoints: THREE.Points | null = null;
  private dustGeo: THREE.BufferGeometry | null = null;
  private dustMat: THREE.PointsMaterial | null = null;
  private numeralPlane!: THREE.Mesh;
  private numeralMat!: THREE.MeshBasicMaterial;
  private numeralBikeId: BikeId | null = null;

  private width = 1280;
  private height = 720;
  private reducedMotion = false;
  private isAsleep = false;
  private arrivalStarted = false;
  private arrivalElapsed = 0;

  private configuratorOpen = false;
  private configBlend = 0;
  private activeBikeId: BikeId = "rc-390";
  private activeVariantSrc = "";
  private activeLighting: LightingId = "studio";
  private hoveredBikeId: BikeId | null = null;

  private orbitYaw = 0;
  private orbitPitch = 0.04;
  private orbitZoom = 0;
  private pointerX = 0;
  private pointerY = 0;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartYaw = 0;
  private dragStartPitch = 0;

  private rafId = 0;
  private lastNow = 0;
  private resizeObserver: ResizeObserver | null = null;
  private disposed = false;
  private cleanupDomListeners: () => void = () => { };

  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpTargetPos = new THREE.Vector3();
  private readonly tmpCamLook = new THREE.Vector3();

  constructor(container: HTMLElement, options: { reducedMotion: boolean } & ShowroomCallbacks) {
    this.container = container;
    this.reducedMotion = options.reducedMotion;
    this.callbacks = options;

    try {
      this.initScene();
      this.bindEvents();
      this.lastNow = performance.now();
      this.loop(this.lastNow);
    } catch {
      this.callbacks.onWebglError?.();
    }
  }

  private getPhotoTexture(src: string, onLoaded?: (tex: THREE.Texture) => void): THREE.Texture {
    const existing = this.textureCache.get(src);
    if (existing) {
      const img = existing.image as { width?: number } | undefined;
      if (img && img.width) {
        onLoaded?.(existing);
      } else if (onLoaded) {
        const queue = this.pendingTexCallbacks.get(src) ?? [];
        queue.push(onLoaded);
        this.pendingTexCallbacks.set(src, queue);
      }
      return existing;
    }

    if (onLoaded) {
      this.pendingTexCallbacks.set(src, [onLoaded]);
    }
    const tex = this.loader.load(src, (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = 4;
      loaded.needsUpdate = true;
      const queued = this.pendingTexCallbacks.get(src) ?? [];
      this.pendingTexCallbacks.delete(src);
      for (const cb of queued) cb(loaded);
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    this.textureCache.set(src, tex);
    return tex;
  }

  private applyTextureAspect(bay: ExhibitionBay, tex: THREE.Texture, isCutout: boolean) {
    const img = tex.image as { width?: number; height?: number } | undefined;
    if (!img || !img.width || !img.height) return;
    const aspect = img.width / img.height;
    const targetH = isCutout ? 1.18 : 1.12;
    const targetW = Math.min(1.96, targetH * aspect);
    const actualH = targetW / aspect;

    bay.frameMesh.scale.set(targetW, actualH, 1);
    bay.frameMesh.position.y = 0.08 + actualH * 0.5 + (isCutout ? 0 : 0.04);

    bay.backingMesh.visible = !isCutout;
    bay.backingMesh.scale.set(targetW + 0.05, actualH + 0.05, 1);
    bay.backingMesh.position.y = bay.frameMesh.position.y;

    bay.borderLine.visible = !isCutout;
    bay.borderLine.scale.set((targetW + 0.05) * 0.5, (actualH + 0.05) * 0.5, 1);
    bay.borderLine.position.y = bay.frameMesh.position.y;

    bay.reflMesh.scale.set(targetW, -actualH, 1);
    bay.reflMesh.position.y = -(0.04 + actualH * 0.5);
  }

  private initScene() {
    this.width = Math.max(320, this.container.clientWidth || window.innerWidth);
    this.height = Math.max(320, this.container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: this.width >= 760,
      powerPreference: "high-performance",
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(this.width, this.height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = false;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const initLook = SHOWROOM_LIGHTING_PRESETS.studio;
    this.scene.background = initLook.backgroundHex.clone();
    this.scene.fog = new THREE.FogExp2(initLook.fogHex.getHex(), 0.048);

    this.camera = new THREE.PerspectiveCamera(36, this.width / this.height, 0.1, 80);
    this.camera.position.set(0, 1.85, 8.8);

    const hemi = new THREE.HemisphereLight(0xf7f5f2, 0x16171a, 1.1);
    this.scene.add(hemi);
    this.ambientLight = new THREE.AmbientLight(initLook.ambientColor, initLook.ambientIntensity);
    this.keyLight = new THREE.DirectionalLight(initLook.keyColor, initLook.keyIntensity);
    this.keyLight.position.copy(initLook.keyPos);
    this.fillLight = new THREE.DirectionalLight(initLook.fillColor, initLook.fillIntensity);
    this.fillLight.position.set(-4.5, 2.8, 3.6);
    this.scene.add(this.ambientLight, this.keyLight, this.fillLight);

    // Architectural charcoal concrete acoustic rear bays (clean spaced columns, restrained light blades)
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 8),
      new THREE.MeshStandardMaterial({ color: 0x121317, roughness: 0.88, metalness: 0.12 })
    );
    backWall.position.set(0, 3.5, -7.2);
    this.scene.add(backWall);

    const colMat = new THREE.MeshStandardMaterial({ color: 0x1a1c21, roughness: 0.65, metalness: 0.25 });
    const colGeo = new THREE.BoxGeometry(0.24, 7.0, 0.28);
    const ribGeo = new THREE.PlaneGeometry(0.018, 4.8);
    for (let i = -8; i <= 8; i++) {
      const x = i * 1.45;
      const col = new THREE.Mesh(colGeo, colMat);
      col.position.set(x, 3.4, -7.05);
      this.scene.add(col);
      if (i % 2 === 0) {
        const mat = new THREE.MeshBasicMaterial({
          color: initLook.accentColor,
          transparent: true,
          opacity: initLook.accentOpacity,
        });
        this.accentRibs.push(mat);
        const rib = new THREE.Mesh(ribGeo, mat);
        rib.position.set(x + 0.14, 2.9, -6.9);
        this.scene.add(rib);
      }
    }

    // 4 Architectural ceiling softbox light rails casting ambient strip reflections
    const baffleGeo = new THREE.PlaneGeometry(15.5, 0.12);
    const baffleMat = new THREE.MeshBasicMaterial({ color: 0xf7f5f2, transparent: true, opacity: 0.2 });
    [-3.1, -1.35, 0.45, 2.2].forEach((z) => {
      const baffle = new THREE.Mesh(baffleGeo, baffleMat);
      baffle.rotation.x = Math.PI * 0.5;
      baffle.position.set(0, 5.45, z);
      this.scene.add(baffle);
    });

    // Subtle slow drifting dust motes across architectural bay lighting (pauses when asleep or reduced motion)
    const dustCount = 150;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = ((i * 73) % 100 - 50) * 0.24;
      dustPositions[i * 3 + 1] = 0.25 + ((i * 37) % 100) * 0.038;
      dustPositions[i * 3 + 2] = -5.5 + ((i * 19) % 100) * 0.085;
    }
    this.dustGeo = new THREE.BufferGeometry();
    this.dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    this.dustMat = new THREE.PointsMaterial({
      color: 0xf7e6d6,
      size: 0.035,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(this.dustGeo, this.dustMat);
    this.scene.add(this.dustPoints);

    // Honed Concrete Showroom Floor (semi-transparent so planar gallery reflections read naturally)
    const floorTex = makeFloorGridTexture();
    this.floorMat = new THREE.MeshStandardMaterial({
      color: initLook.floorHex,
      map: floorTex,
      roughness: 0.3,
      metalness: 0.42,
      transparent: true,
      opacity: 0.88,
    });
    this.floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), this.floorMat);
    this.floorMesh.rotation.x = -Math.PI * 0.5;
    this.scene.add(this.floorMesh);

    // Subtle background model designation plane during focused inspection
    this.numeralMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    this.numeralPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), this.numeralMat);
    this.numeralPlane.position.set(0, 1.35, -1.5);
    this.scene.add(this.numeralPlane);

    const shadowTex = makeContactShadowTex();
    SHOWROOM_BIKES.forEach((bike, idx) => {
      const bay = this.createBay(bike.id, idx, SHOWROOM_BIKES.length, shadowTex);
      this.bays.push(bay);
      this.bayById.set(bike.id, bay);
    });

    this.resize();
    this.refreshNumeralTexture(this.activeBikeId);
  }

  private createBay(
    bikeId: BikeId,
    idx: number,
    count: number,
    shadowTex: THREE.CanvasTexture
  ): ExhibitionBay {
    const bike = BIKES_BY_ID[bikeId];
    const leadVariant = bike.gallery[0];
    const t = count > 1 ? idx / (count - 1) - 0.5 : 0;
    const basePos = new THREE.Vector3(t * 7.8, 0, Math.abs(t) * 0.65 - 0.2);
    const baseYaw = -t * 0.22;

    const group = new THREE.Group();

    // Chamfered architectural steel plinth base
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.07, 1.25),
      new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.45, metalness: 0.65 })
    );
    plinth.position.y = 0.035;
    group.add(plinth);

    const plinthRingMat = new THREE.MeshBasicMaterial({
      color: 0xf7f5f2,
      transparent: true,
      opacity: 0.22,
    });
    const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.014, 1.27), plinthRingMat);
    plinthTrim.position.y = 0.068;
    group.add(plinthTrim);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 0.72),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.85, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI * 0.5;
    shadowPlane.position.y = 0.073;
    group.add(shadowPlane);

    // Backing museum titanium card behind non-cutout full photographs
    const backingMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x181a20, roughness: 0.42, metalness: 0.62 })
    );
    backingMesh.position.z = -0.025;
    backingMesh.visible = !leadVariant.isCutout;
    group.add(backingMesh);

    const pts = [
      new THREE.Vector3(-1, -1, 0),
      new THREE.Vector3(1, -1, 0),
      new THREE.Vector3(1, 1, 0),
      new THREE.Vector3(-1, 1, 0),
    ];
    const borderGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const borderMat = new THREE.LineBasicMaterial({ color: 0x6f737a, transparent: true, opacity: 0.55 });
    const borderLine = new THREE.LineLoop(borderGeo, borderMat);
    borderLine.position.z = 0.01;
    borderLine.visible = !leadVariant.isCutout;
    group.add(borderLine);

    const frameMat = new THREE.MeshBasicMaterial({
      map: null,
      transparent: true,
      alphaTest: leadVariant.isCutout ? 0.04 : 0,
      opacity: 1,
      side: THREE.DoubleSide,
    });
    const frameMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), frameMat);
    frameMesh.position.set(0, 0.72, 0.004);
    group.add(frameMesh);

    const reflMat = new THREE.MeshBasicMaterial({
      map: null,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const reflMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), reflMat);
    reflMesh.position.set(0, -0.68, 0.004);
    group.add(reflMesh);

    const bay: ExhibitionBay = {
      bikeId,
      variantSrc: leadVariant.src,
      isCutout: leadVariant.isCutout,
      basePos,
      baseYaw,
      group,
      frameMesh,
      frameMat,
      backingMesh,
      borderLine,
      borderMat,
      reflMesh,
      reflMat,
      plinthRingMat,
      hoverAmount: 0,
      arrivalProgress: this.reducedMotion ? 1 : 0,
      arrivalDelay: idx * 0.16,
    };

    const tex = this.getPhotoTexture(leadVariant.src, (loaded) => {
      if (!this.disposed) this.applyTextureAspect(bay, loaded, bay.isCutout);
    });
    frameMat.map = tex;
    reflMat.map = tex;
    frameMat.needsUpdate = true;
    reflMat.needsUpdate = true;

    this.scene.add(group);
    return bay;
  }

  private getOrCreateExtraBay(bikeId: BikeId): ExhibitionBay {
    if (this.extraBay && this.extraBay.bikeId === bikeId) {
      this.extraBay.group.visible = true;
      return this.extraBay;
    }
    if (this.extraBay) {
      this.scene.remove(this.extraBay.group);
      this.disposeBayResources(this.extraBay);
    }
    this.extraBay = this.createBay(bikeId, 0, 1, makeContactShadowTex());
    this.extraBay.arrivalProgress = 1;
    return this.extraBay;
  }

  private disposeBayResources(bay: ExhibitionBay) {
    bay.frameMesh.geometry.dispose();
    bay.frameMat.dispose();
    bay.backingMesh.geometry.dispose();
    bay.borderLine.geometry.dispose();
    bay.borderMat.dispose();
    bay.reflMesh.geometry.dispose();
    bay.reflMat.dispose();
    bay.plinthRingMat.dispose();
  }

  private refreshNumeralTexture(bikeId: BikeId) {
    if (this.numeralBikeId === bikeId) return;
    this.numeralBikeId = bikeId;
    const bike = BIKES_BY_ID[bikeId];
    this.numeralMat.map?.dispose();
    this.numeralMat.map = makeNumeralTexture(bike?.numeral ?? "KTM");
    this.numeralMat.needsUpdate = true;
  }

  private bindEvents() {
    const dom = this.renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (!this.configuratorOpen) return;
      this.isDragging = true;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragStartYaw = this.orbitYaw;
      this.dragStartPitch = this.orbitPitch;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      this.pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      this.pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (this.isDragging && this.configuratorOpen) {
        const dx = (e.clientX - this.dragStartX) / Math.max(300, rect.width);
        const dy = (e.clientY - this.dragStartY) / Math.max(300, rect.height);
        // Constrained 2.5D inspection sweep keeps photography facing the viewer naturally
        this.orbitYaw = THREE.MathUtils.clamp(this.dragStartYaw + dx * 0.72, -0.34, 0.34);
        this.orbitPitch = THREE.MathUtils.clamp(this.dragStartPitch + dy * 0.25, -0.06, 0.18);
      }
    };

    const onPointerUp = () => {
      this.isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (!this.configuratorOpen) return;
      e.preventDefault();
      this.orbitZoom = THREE.MathUtils.clamp(this.orbitZoom + e.deltaY * 0.0022, -0.55, 0.85);
    };

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: false });

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);

    this.cleanupDomListeners = () => {
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("wheel", onWheel);
    };
  }

  resize() {
    if (this.disposed) return;
    const w = Math.max(320, this.container.clientWidth || window.innerWidth);
    const h = Math.max(320, this.container.clientHeight || window.innerHeight);
    this.width = w;
    this.height = h;
    const isPortrait = w < 768;
    this.camera.fov = isPortrait ? 45 : 36;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);

    const mobileSlots: Array<[number, number, number]> = [
      [-1.12, -2.55, 0.14],
      [1.12, -2.55, -0.14],
      [-1.42, 1.0, 0.12],
      [0.0, -0.65, 0.0],
      [1.42, 1.0, -0.12],
    ];
    const bayScale = isPortrait ? 0.6 : 1.0;
    const count = this.bays.length;
    this.bays.forEach((bay, idx) => {
      bay.group.scale.setScalar(bayScale);
      if (isPortrait) {
        const [mx, mz, myaw] = mobileSlots[idx] ?? [0, 0, 0];
        bay.basePos.set(mx, 0, mz);
        bay.baseYaw = myaw;
      } else {
        const t = count > 1 ? idx / (count - 1) - 0.5 : 0;
        const spread = Math.min(8.2, (w / 1440) * 8.2);
        bay.basePos.set(t * spread, 0, Math.abs(t) * 0.65 - 0.2);
        bay.baseYaw = -t * 0.2;
      }
    });
    if (this.extraBay) {
      this.extraBay.group.scale.setScalar(bayScale);
    }
  }

  setAsleep(asleep: boolean) {
    this.isAsleep = asleep;
    if (!asleep) this.lastNow = performance.now();
  }

  triggerArrival() {
    this.arrivalStarted = true;
    if (this.reducedMotion) this.bays.forEach((b) => (b.arrivalProgress = 1));
  }

  setHoveredBike(bikeId: BikeId | null) {
    this.hoveredBikeId = bikeId;
  }

  setConfiguratorState(opts: {
    open: boolean;
    bikeId: BikeId;
    variantId: string;
    lighting: LightingId;
  }) {
    const switchingBike = opts.bikeId !== this.activeBikeId;
    const openingNow = opts.open && !this.configuratorOpen;
    this.configuratorOpen = opts.open;
    this.activeBikeId = opts.bikeId;
    this.activeLighting = opts.lighting;

    const bike = BIKES_BY_ID[opts.bikeId];
    const variant = bike?.gallery.find((g) => g.id === opts.variantId) ?? bike?.gallery[0];
    if (variant) {
      this.activeVariantSrc = variant.src;
      const targetBay = this.bayById.get(opts.bikeId) ?? (opts.open ? this.getOrCreateExtraBay(opts.bikeId) : null);
      if (targetBay && targetBay.variantSrc !== variant.src) {
        targetBay.variantSrc = variant.src;
        targetBay.isCutout = variant.isCutout;
        targetBay.frameMat.alphaTest = variant.isCutout ? 0.04 : 0;
        targetBay.backingMesh.visible = !variant.isCutout;
        targetBay.borderLine.visible = !variant.isCutout;
        const tex = this.getPhotoTexture(variant.src, (loaded) => {
          if (!this.disposed) this.applyTextureAspect(targetBay, loaded, variant.isCutout);
        });
        targetBay.frameMat.map = tex;
        targetBay.reflMat.map = tex;
        targetBay.frameMat.needsUpdate = true;
        targetBay.reflMat.needsUpdate = true;
      }
    }

    if (openingNow || switchingBike) {
      this.orbitYaw = 0;
      this.orbitPitch = 0.04;
      this.orbitZoom = 0;
    }
    this.refreshNumeralTexture(opts.bikeId);
  }

  resetOrbit() {
    this.orbitYaw = 0;
    this.orbitPitch = 0.04;
    this.orbitZoom = 0;
  }

  private loop = (now: number) => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);
    if (this.isAsleep) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastNow) / 1000));
    this.lastNow = now;

    if (this.dustPoints && !this.reducedMotion) {
      this.dustPoints.rotation.y += dt * 0.015;
    }

    if (this.arrivalStarted && !this.reducedMotion) {
      this.arrivalElapsed += dt;
    }

    const goalConfigBlend = this.configuratorOpen ? 1 : 0;
    const blendRate = this.reducedMotion ? 1 : 1 - Math.exp(-5.4 * dt);
    this.configBlend += (goalConfigBlend - this.configBlend) * blendRate;

    const lookTarget = SHOWROOM_LIGHTING_PRESETS[this.activeLighting];
    const lightLerp = this.reducedMotion ? 1 : 1 - Math.exp(-6.5 * dt);
    (this.scene.background as THREE.Color).lerp(lookTarget.backgroundHex, lightLerp);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.lerp(lookTarget.fogHex, lightLerp);
    }
    this.ambientLight.color.lerp(lookTarget.ambientColor, lightLerp);
    this.ambientLight.intensity += (lookTarget.ambientIntensity - this.ambientLight.intensity) * lightLerp;
    this.keyLight.color.lerp(lookTarget.keyColor, lightLerp);
    this.keyLight.intensity += (lookTarget.keyIntensity - this.keyLight.intensity) * lightLerp;
    this.keyLight.position.lerp(lookTarget.keyPos, lightLerp);
    this.fillLight.color.lerp(lookTarget.fillColor, lightLerp);
    this.fillLight.intensity += (lookTarget.fillIntensity - this.fillLight.intensity) * lightLerp;
    this.floorMat.color.lerp(lookTarget.floorHex, lightLerp);
    for (const r of this.accentRibs) {
      r.color.lerp(lookTarget.accentColor, lightLerp);
      r.opacity += (lookTarget.accentOpacity - r.opacity) * lightLerp;
    }

    const activeExtraBay =
      this.configuratorOpen && !this.bayById.has(this.activeBikeId)
        ? this.getOrCreateExtraBay(this.activeBikeId)
        : null;
    if (this.extraBay && !activeExtraBay) {
      this.extraBay.group.visible = false;
    }

    const allRenderBays = activeExtraBay ? [...this.bays, activeExtraBay] : this.bays;

    const isPortraitNow = this.width < 768;
    for (const bay of allRenderBays) {
      const isSelected = bay.bikeId === this.activeBikeId;
      const isHovered = bay.bikeId === this.hoveredBikeId && !this.configuratorOpen;
      const goalBayScale = isPortraitNow && !(this.configuratorOpen && isSelected) ? 0.6 : 1.0;
      const nextBayScale = bay.group.scale.x + (goalBayScale - bay.group.scale.x) * (this.reducedMotion ? 1 : 1 - Math.exp(-8 * dt));
      bay.group.scale.setScalar(nextBayScale);

      if (!this.reducedMotion && this.arrivalStarted) {
        bay.arrivalProgress = THREE.MathUtils.clamp((this.arrivalElapsed - bay.arrivalDelay) / 0.9, 0, 1);
      }

      const easeOut = 1 - Math.pow(1 - bay.arrivalProgress, 3);
      const slideInOffset = (1 - easeOut) * -2.6;

      bay.hoverAmount += ((isHovered ? 1 : 0) - bay.hoverAmount) * (1 - Math.exp(-8 * dt));

      const pushDir = bay.basePos.x >= 0 ? 1 : -1;
      const bayX =
        THREE.MathUtils.lerp(
          bay.basePos.x,
          isSelected ? 0 : bay.basePos.x + pushDir * 6.2,
          this.configBlend
        ) + slideInOffset * Math.sin(bay.baseYaw);

      const bayZ =
        THREE.MathUtils.lerp(
          bay.basePos.z + bay.hoverAmount * 0.24,
          isSelected ? 0.35 : -3.8,
          this.configBlend
        ) + slideInOffset * Math.cos(bay.baseYaw);

      const yawGoal = THREE.MathUtils.lerp(
        bay.baseYaw,
        isSelected ? this.orbitYaw : bay.baseYaw * 1.25,
        this.configBlend
      );

      bay.group.visible = isSelected || this.configBlend < 0.92;
      bay.group.position.set(bayX, isHovered && !this.configuratorOpen ? bay.hoverAmount * 0.025 : 0, bayZ);
      bay.group.rotation.set(0, yawGoal, 0);

      const fade = isSelected ? 1 : 1 - this.configBlend;
      const dim = !this.configuratorOpen && this.hoveredBikeId && !isHovered ? 0.62 : 1.0;
      bay.frameMat.opacity = fade * dim;
      bay.reflMat.opacity = fade * dim * 0.16;

      bay.plinthRingMat.color.setHex(isHovered || (isSelected && this.configuratorOpen) ? 0xff6600 : 0xf7f5f2);
      bay.plinthRingMat.opacity = isHovered || (isSelected && this.configuratorOpen) ? 0.85 : 0.22;
      bay.borderMat.color.setHex(isHovered ? 0xff6600 : 0x8f9297);
    }

    this.numeralMat.opacity = this.configBlend * 0.36;
    this.numeralPlane.position.y = THREE.MathUtils.lerp(0.5, 1.32, this.configBlend);

    const isPortrait = this.width < 768;
    const showroomCamZ = isPortrait ? 11.8 : 9.4;
    const showroomCamY = isPortrait ? 2.55 : 1.85;
    const configDist = (isPortrait ? 3.85 : 2.95) + this.orbitZoom;

    const targetCamX = THREE.MathUtils.lerp(
      this.pointerX * 0.2,
      this.configuratorOpen && !isPortrait ? 0.38 : 0,
      this.configBlend
    );
    const targetCamY = THREE.MathUtils.lerp(
      showroomCamY - this.pointerY * 0.08,
      0.86 + this.orbitPitch * 1.15,
      this.configBlend
    );
    const targetCamZ = THREE.MathUtils.lerp(showroomCamZ, configDist, this.configBlend);

    this.tmpTargetPos.set(targetCamX, targetCamY, targetCamZ);
    this.camera.position.lerp(this.tmpTargetPos, this.reducedMotion ? 1 : 1 - Math.exp(-5.8 * dt));

    this.tmpCamLook.set(
      THREE.MathUtils.lerp(0, isPortrait ? 0 : 0.36, this.configBlend),
      THREE.MathUtils.lerp(isPortrait ? 0.28 : 0.68, 0.72, this.configBlend),
      THREE.MathUtils.lerp(-0.15, 0.35, this.configBlend)
    );
    this.camera.lookAt(this.tmpCamLook);

    this.renderer.render(this.scene, this.camera);

    if (this.callbacks.onProjectedSlots && this.configBlend < 0.35) {
      const projected: ProjectedSlot[] = this.bays.map((bay) => {
        this.tmpVec.copy(bay.basePos);
        this.tmpVec.y = isPortrait ? -0.09 : -0.14;
        this.tmpVec.project(this.camera);
        const visible = this.tmpVec.z < 1 && Math.abs(this.tmpVec.x) <= 1.04;
        return {
          bikeId: bay.bikeId,
          x: (this.tmpVec.x * 0.5 + 0.5) * this.width,
          y: (-this.tmpVec.y * 0.5 + 0.5) * this.height,
          visible,
        };
      });
      this.callbacks.onProjectedSlots(projected);
    }
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    this.cleanupDomListeners();
    this.numeralMat?.map?.dispose();
    this.dustGeo?.dispose();
    this.dustMat?.dispose();
    for (const bay of this.bays) this.disposeBayResources(bay);
    if (this.extraBay) this.disposeBayResources(this.extraBay);
    for (const tex of this.textureCache.values()) tex.dispose();
    this.textureCache.clear();
    this.renderer?.dispose();
    this.renderer?.domElement?.remove();
  }
}
