import * as THREE from "three";
import type { BikeId } from "@/data/bikes";

export type GalleryRoomId = "heritage" | "racing" | "enduro" | "showroom";

export interface ProjectedGalleryPlinth {
  bikeId: BikeId;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface GalleryCallbacks {
  onRoomChange?: (room: GalleryRoomId) => void;
  onProgressChange?: (progress: number) => void;
  onPlinthUpdate?: (plinths: ProjectedGalleryPlinth[]) => void;
  onWebglError?: () => void;
}

export const GALLERY_ROOMS: ReadonlyArray<{
  id: GalleryRoomId;
  label: string;
  subtitle: string;
  startS: number;
  endS: number;
  targetProgress: number;
}> = [
  { id: "heritage", label: "01 · Mattighofen", subtitle: "Austrian Engineering Center", startS: -8, endS: 10, targetProgress: 0.06 },
  { id: "racing", label: "02 · Factory Racing", subtitle: "Red Bull KTM & GP Paddock", startS: 10, endS: 28, targetProgress: 0.34 },
  { id: "enduro", label: "03 · Enduro & Rally", subtitle: "EXC-F Six Days & FMX Action", startS: 28, endS: 46, targetProgress: 0.63 },
  { id: "showroom", label: "04 · India Models", subtitle: "Verified Showcase & Ownership", startS: 46, endS: 66, targetProgress: 0.92 },
] as const;

interface PlinthStation {
  bikeId: BikeId;
  title: string;
  subtitle: string;
  anchor: THREE.Vector3;
  group: THREE.Group;
}

const S_START = -6;
const S_END = 60;
const EYE_H = 1.62;

function centerXAt(s: number): number {
  return Math.sin(s * 0.072) * 1.45;
}

function makeMuralPlacardTex(label: string, credit: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#16181e";
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = "#ff6600";
  ctx.fillRect(0, 0, 512, 5);
  ctx.fillStyle = "#f7f5f2";
  ctx.font = "800 26px system-ui, -apple-system, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(label.toUpperCase(), 20, 38);
  ctx.fillStyle = "#8f9297";
  ctx.font = "600 18px system-ui, -apple-system, sans-serif";
  ctx.fillText(credit, 20, 72);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class GalleryEngine {
  private container: HTMLElement;
  private callbacks: GalleryCallbacks;
  private reducedMotion: boolean;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private loader = new THREE.TextureLoader();

  private plinths: PlinthStation[] = [];
  private disposables: Array<{ dispose: () => void }> = [];
  private active = false;
  private disposed = false;
  private built = false;
  private rafId = 0;
  private lastNow = 0;

  private scrollProgress = 0;
  private walkedS = S_START;
  private walkVel = 0;
  private currentRoom: GalleryRoomId = "heritage";
  private width = 1280;
  private height = 720;

  private readonly tmpVec = new THREE.Vector3();

  constructor(container: HTMLElement, options: { reducedMotion: boolean } & GalleryCallbacks) {
    this.container = container;
    this.reducedMotion = options.reducedMotion;
    this.callbacks = options;

    try {
      this.initScene();
    } catch {
      this.callbacks.onWebglError?.();
    }
  }

  private addTex(src: string, onLoad?: (tex: THREE.Texture) => void): THREE.Texture {
    const tex = this.loader.load(src, (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = 4;
      loaded.needsUpdate = true;
      onLoad?.(loaded);
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    this.disposables.push(tex);
    return tex;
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
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#0e0f12");
    this.scene.fog = new THREE.FogExp2(0x0e0f12, 0.032);

    this.camera = new THREE.PerspectiveCamera(44, this.width / this.height, 0.1, 90);
    this.camera.position.set(centerXAt(S_START), EYE_H, S_START);

    const hemi = new THREE.HemisphereLight(0xf7f5f2, 0x16171a, 0.9);
    const dir = new THREE.DirectionalLight(0xffffff, 0.72);
    dir.position.set(1.2, 8.5, 4);
    this.scene.add(hemi, dir);

    // Honed Satin Basalt Floor across entire pavilion (low glare)
    const floorGeo = new THREE.PlaneGeometry(18, 88);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x101115, roughness: 0.78, metalness: 0.14 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.set(0, 0, (S_START + S_END) * 0.5);
    this.scene.add(floor);
    this.disposables.push(floorGeo, floorMat);

    // Architectural Structural Bays, Walls & Linear Ceiling Louvers along pavilion curve
    const ribGeo = new THREE.BoxGeometry(0.24, 4.1, 0.28);
    const ribMat = new THREE.MeshStandardMaterial({ color: 0x1b1c22, roughness: 0.65, metalness: 0.28 });
    const beamGeo = new THREE.BoxGeometry(8.8, 0.14, 0.22);
    const lightGeo = new THREE.PlaneGeometry(5.6, 0.06);
    const lightMat = new THREE.MeshBasicMaterial({ color: 0xf7f5f2, transparent: true, opacity: 0.45 });
    const orangeHairGeo = new THREE.PlaneGeometry(0.02, 3.4);
    const orangeHairMat = new THREE.MeshBasicMaterial({ color: 0xff6600, transparent: true, opacity: 0.42 });
    this.disposables.push(ribGeo, ribMat, beamGeo, lightGeo, lightMat, orangeHairGeo, orangeHairMat);

    for (let s = S_START - 2; s <= S_END + 6; s += 3.2) {
      const cx = centerXAt(s);
      for (const side of [-1, 1]) {
        const col = new THREE.Mesh(ribGeo, ribMat);
        col.position.set(cx + side * 4.4, 2.05, s);
        this.scene.add(col);
      }
      const beam = new THREE.Mesh(beamGeo, ribMat);
      beam.position.set(cx, 4.15, s);
      this.scene.add(beam);

      const cove = new THREE.Mesh(lightGeo, lightMat);
      cove.rotation.x = Math.PI * 0.5;
      cove.position.set(cx, 4.06, s + 1.6);
      this.scene.add(cove);
    }

    // Subtle warm tungsten-orange recessed corridor floor light guides
    const edgeStripGeo = new THREE.PlaneGeometry(0.04, 70);
    const edgeStripMat = new THREE.MeshBasicMaterial({ color: 0xff6600, transparent: true, opacity: 0.24 });
    this.disposables.push(edgeStripGeo, edgeStripMat);
    [-3.1, 3.1].forEach((offsetX) => {
      const strip = new THREE.Mesh(edgeStripGeo, edgeStripMat);
      strip.rotation.x = -Math.PI * 0.5;
      strip.position.set(offsetX, 0.008, (S_START + S_END) * 0.5);
      this.scene.add(strip);
    });

    // Subtle dark architectural side walls
    const wallGeo = new THREE.PlaneGeometry(86, 4.2);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x101115, roughness: 0.9, metalness: 0.08 });
    this.disposables.push(wallGeo, wallMat);
    [-4.65, 4.65].forEach((offsetX) => {
      const wall = new THREE.Mesh(wallGeo, wallMat);
      wall.rotation.y = offsetX < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      wall.position.set(offsetX * 1.15, 2.1, 27);
      this.scene.add(wall);
    });

    // Framed Large-Format Real Photography Murals with Museum Placards hung cleanly along pavilion galleries
    const exhibitionPhotos: ReadonlyArray<{ s: number; side: -1 | 1; src: string; label: string; credit: string }> = [
      { s: -1.2, side: -1, src: "/media/editorial/mattighofen-hq.jpg", label: "Mattighofen Campus", credit: "KTM AG · CC BY-SA 4.0" },
      { s: 5.2, side: 1, src: "/media/editorial/mattighofen-rnd.jpg", label: "Entwicklungszentrum R&D", credit: "KTM AG · CC BY-SA 4.0" },
      { s: 13.5, side: -1, src: "/media/editorial/motogp-rc16-paddock.jpg", label: "Red Bull KTM RC16", credit: "KTM AG · CC BY-SA 4.0" },
      { s: 21.5, side: 1, src: "/media/editorial/motogp-rc16-detail.jpg", label: "RC16 Trellis & Brakes", credit: "Rainmaker47 · CC BY-SA 4.0" },
      { s: 29.8, side: -1, src: "/media/editorial/enduro-championship.jpg", label: "French Enduro #310", credit: "Benoit Prieur · CC0" },
      { s: 37.5, side: 1, src: "/media/editorial/goodwood-fmx-2025.jpg", label: "Goodwood FMX 2025", credit: "Mark from Brighton · CC BY 4.0" },
      { s: 44.0, side: -1, src: "/media/bikes/rc8-r-studio.png", label: "1190 RC8 R Heritage", credit: "KTM AG · CC BY-SA 4.0" },
      { s: 48.0, side: 1, src: "/media/editorial/catalunya-moto3-ktm.jpg", label: "Catalunya Moto3", credit: "Thibaut Fontaine · CC BY-SA 4.0" },
      { s: 54.5, side: -1, src: "/media/editorial/rc-8c-track.jpg", label: "KTM RC 8C Carbon", credit: "Kawasaki ninja 400 · CC0" },
    ];

    const backingMat = new THREE.MeshBasicMaterial({ color: 0x22252d });
    this.disposables.push(backingMat);

    for (const item of exhibitionPhotos) {
      const cx = centerXAt(item.s);
      const frame = new THREE.Group();
      frame.position.set(cx + item.side * 3.15, 1.94, item.s);
      frame.rotation.y = item.side < 0 ? Math.PI - 1.12 : -(Math.PI - 1.12);

      const plate = new THREE.Mesh(new THREE.BoxGeometry(2.96, 1.98, 0.05), backingMat);
      plate.position.z = -0.03;
      const tex = this.addTex(item.src);
      const photoGeo = new THREE.PlaneGeometry(2.8, 1.84);
      const photoMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: item.src.endsWith(".png"),
        alphaTest: item.src.endsWith(".png") ? 0.04 : 0,
      });
      const photoMesh = new THREE.Mesh(photoGeo, photoMat);
      photoMesh.position.z = 0.01;

      const hair = new THREE.Mesh(orangeHairGeo, orangeHairMat);
      hair.rotation.z = Math.PI * 0.5;
      hair.position.set(0, -1.0, 0.01);

      const placardTex = makeMuralPlacardTex(item.label, item.credit);
      const placardGeo = new THREE.PlaneGeometry(2.2, 0.41);
      const placardMat = new THREE.MeshBasicMaterial({ map: placardTex });
      const placardMesh = new THREE.Mesh(placardGeo, placardMat);
      placardMesh.position.set(0, -1.27, 0.015);

      frame.add(plate, photoMesh, hair, placardMesh);
      this.scene.add(frame);
      this.disposables.push(plate.geometry, photoGeo, photoMat, placardTex, placardGeo, placardMat);
    }

    // Center Illuminated Studio Cutout Exhibition Plinths (100% Real KTM AG Cutout Photography)
    const plinthConfigs: ReadonlyArray<{
      bikeId: BikeId;
      title: string;
      subtitle: string;
      s: number;
      offsetX: number;
      src: string;
    }> = [
      {
        bikeId: "350-exc-f",
        title: "KTM 350 EXC-F",
        subtitle: "VRTS Official KTM AG Studio Cutout",
        s: 29,
        offsetX: 1.0,
        src: "/media/bikes/350-exc-f-studio.png",
      },
      {
        bikeId: "1290-super-adventure-s",
        title: "1290 Super Adventure",
        subtitle: "Official KTM AG Studio Cutout (R Twin Platform)",
        s: 51,
        offsetX: -0.9,
        src: "/media/bikes/1290-super-adventure-studio.png",
      },
      {
        bikeId: "1390-super-duke-r",
        title: "1390 / 1290 Super Duke Lineage",
        subtitle: "LC8 Flagship Studio Exhibition Cutout",
        s: 17,
        offsetX: -0.95,
        src: "/media/bikes/1290-super-duke-se-studio.png",
      },
      {
        bikeId: "rc-390",
        title: "KTM RC 390",
        subtitle: "First-Gen Twin Projector Supersport (Andrew Pons · CC0)",
        s: 43,
        offsetX: 0.95,
        src: "/media/bikes/rc-390-main.jpg",
      },
    ];

    const baseCylGeo = new THREE.CylinderGeometry(1.1, 1.18, 0.14, 48);
    const baseCylMat = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.35, metalness: 0.65 });
    const ringGeo = new THREE.RingGeometry(1.06, 1.09, 48);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff6600, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
    this.disposables.push(baseCylGeo, baseCylMat, ringGeo, ringMat);

    for (const p of plinthConfigs) {
      const x = centerXAt(p.s) + p.offsetX;
      const g = new THREE.Group();
      g.position.set(x, 0, p.s);

      const pedestal = new THREE.Mesh(baseCylGeo, baseCylMat);
      pedestal.position.y = 0.07;
      const orangeRing = new THREE.Mesh(ringGeo, ringMat);
      orangeRing.rotation.x = -Math.PI * 0.5;
      orangeRing.position.y = 0.142;

      const isCutout = p.src.endsWith(".png");
      const cutoutGeo = new THREE.PlaneGeometry(1.75, 1.06);
      const cutoutMat = new THREE.MeshBasicMaterial({
        map: this.addTex(p.src, (loaded) => {
          const img = loaded.image as { width?: number; height?: number } | undefined;
          if (!img || !img.width || !img.height) return;
          const asp = img.width / img.height;
          const h = 1.08;
          const w = Math.min(1.85, h * asp);
          cutoutMesh.scale.set(w / 1.75, h / 1.06, 1);
          if (!isCutout) {
            easelBack.scale.set((w + 0.08) / 1.83, (h + 0.08) / 1.14, 1);
          }
        }),
        transparent: isCutout,
        alphaTest: isCutout ? 0.04 : 0,
        side: THREE.DoubleSide,
      });
      const cutoutMesh = new THREE.Mesh(cutoutGeo, cutoutMat);
      cutoutMesh.position.y = 0.68;

      const easelGeo = new THREE.BoxGeometry(1.83, 1.14, 0.04);
      const easelBack = new THREE.Mesh(easelGeo, backingMat);
      easelBack.position.set(0, 0.68, -0.025);
      easelBack.visible = !isCutout;

      g.add(pedestal, orangeRing, easelBack, cutoutMesh);
      this.scene.add(g);
      this.disposables.push(cutoutGeo, cutoutMat, easelGeo);

      this.plinths.push({
        bikeId: p.bikeId,
        title: p.title,
        subtitle: p.subtitle,
        anchor: new THREE.Vector3(x, 0.25, p.s),
        group: g,
      });
    }

    this.built = true;
    this.resize();
    this.renderFrame();
  }

  setActive(active: boolean) {
    this.active = active;
    if (active && !this.disposed) {
      this.lastNow = performance.now();
      if (!this.rafId) this.rafId = requestAnimationFrame(this.loop);
    } else if (!active && this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  setProgress(p: number) {
    const next = THREE.MathUtils.clamp(p, 0, 1);
    this.scrollProgress = next;
    this.callbacks.onProgressChange?.(next);
  }

  resize() {
    if (this.disposed || !this.built) return;
    const w = Math.max(320, this.container.clientWidth || window.innerWidth);
    const h = Math.max(320, this.container.clientHeight || window.innerHeight);
    this.width = w;
    this.height = h;
    this.camera.aspect = w / h;
    this.camera.fov = w < 760 ? 52 : 44;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private renderFrame() {
    if (this.disposed || !this.built) return;

    const camX = centerXAt(this.walkedS);
    const aheadS = Math.min(S_END + 6, this.walkedS + 7.5);
    const aheadX = centerXAt(aheadS);

    this.camera.position.set(camX, EYE_H, this.walkedS);
    this.camera.lookAt(aheadX, 1.48, aheadS);

    // Orient studio cutouts softly toward camera
    for (const pl of this.plinths) {
      pl.group.lookAt(this.camera.position.x, 0, this.camera.position.z);
    }

    const activeRoomObj =
      GALLERY_ROOMS.find((r) => this.walkedS >= r.startS && this.walkedS <= r.endS) ?? GALLERY_ROOMS[0];
    if (activeRoomObj.id !== this.currentRoom) {
      this.currentRoom = activeRoomObj.id;
      this.callbacks.onRoomChange?.(activeRoomObj.id);
    }

    if (this.callbacks.onPlinthUpdate) {
      const projected: ProjectedGalleryPlinth[] = this.plinths.map((pl) => {
        const dz = pl.anchor.z - this.walkedS;
        if (dz < 1.2 || dz > 17.0) {
          return { bikeId: pl.bikeId, title: pl.title, subtitle: pl.subtitle, x: -999, y: -999, visible: false };
        }
        this.tmpVec.copy(pl.anchor).project(this.camera);
        return {
          bikeId: pl.bikeId,
          title: pl.title,
          subtitle: pl.subtitle,
          x: (this.tmpVec.x * 0.5 + 0.5) * this.width,
          y: (-this.tmpVec.y * 0.5 + 0.5) * this.height,
          visible: this.tmpVec.z < 1 && Math.abs(this.tmpVec.x) <= 0.9,
        };
      });
      this.callbacks.onPlinthUpdate(projected);
    }

    this.renderer.render(this.scene, this.camera);
  }

  private loop = (now: number) => {
    if (!this.active || this.disposed) {
      this.rafId = 0;
      return;
    }
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastNow) / 1000));
    this.lastNow = now;

    const targetS = THREE.MathUtils.lerp(S_START, S_END, this.scrollProgress);
    const dist = targetS - this.walkedS;
    if (Math.abs(dist) > 14 || this.reducedMotion) {
      this.walkedS = targetS;
      this.walkVel = 0;
    } else {
      const omega = 6.8;
      const force = dist * omega * omega - this.walkVel * (2 * omega);
      this.walkVel = THREE.MathUtils.clamp(this.walkVel + force * dt, -14, 14);
      this.walkedS += this.walkVel * dt;
    }

    this.renderFrame();
  };

  dispose() {
    this.disposed = true;
    this.setActive(false);
    for (const d of this.disposables) d.dispose();
    this.disposables = [];
    this.renderer?.dispose();
    this.renderer?.domElement?.remove();
  }
}
