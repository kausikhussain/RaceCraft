import { ASSETS_BY_ID, type AssetRecord } from "./assetManifest";

export type BikeId =
  | "rc-390"
  | "ktm-rc-200"
  | "ktm-390-duke"
  | "ktm-200-duke"
  | "ktm-390-adventure-r"
  | "350-exc-f"
  | "1390-super-duke-r"
  | "1290-super-adventure-s";

export type SegmentId = "naked" | "supersport" | "adventure" | "enduro";
export type TypeDoorCategoryId = "adventure" | "naked" | "enduro" | "street" | "touring";
export type LightingId = "studio" | "warm";

export type IndiaAvailabilityStatus =
  | "Active India Retail"
  | "Limited Import (CBU)"
  | "Competition / Track & Trail Import";

export interface ModelPhotoVariant {
  readonly id: string;
  readonly label: string;
  readonly caption: string;
  readonly swatchHex: string;
  readonly assetId: string;
  readonly src: string;
  readonly isCutout: boolean;
}

export interface BikeSpecRow {
  readonly label: string;
  readonly value: string;
}

export interface KtmBike {
  readonly id: BikeId;
  readonly slug: string;
  readonly name: string;
  readonly shortName: string;
  readonly numeral: string;
  readonly segment: SegmentId;
  readonly categoryDoors: readonly TypeDoorCategoryId[];
  readonly indiaStatus: IndiaAvailabilityStatus;
  readonly showroomSlotIndex: number | null;
  readonly displacementCc: number;
  readonly powerPs: number | null;
  readonly torqueNm: number | null;
  readonly kerbWeightKg: number | null;
  readonly fuelCapacityL: number | null;
  readonly seatHeightMm: number | null;
  readonly wheelbaseMm: number;
  readonly priceInr: number;
  readonly priceLabelNote: string;
  readonly tagline: string;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly engine: string;
  readonly power: string;
  readonly torque: string;
  readonly weight: string;
  readonly fuelCapacity: string;
  readonly seatHeight: string;
  readonly transmission: string;
  readonly brakes: string;
  readonly suspension: string;
  readonly electronics: string;
  readonly publishedIndiaColourways: readonly string[];
  readonly defaultVariantId: string;
  readonly gallery: readonly ModelPhotoVariant[];
  readonly photoTransparencyNote: string;
  readonly specRows: readonly BikeSpecRow[];
  readonly sourceName: string;
  readonly sourceUrl: string;
  readonly verifiedDate: string;
}

export interface AdditionalIndiaModelRef {
  readonly name: string;
  readonly segment: string;
  readonly indiaStatus: string;
  readonly referencePriceInr: number;
  readonly engine: string;
  readonly sourceUrl: string;
}

function resolveSrc(assetId: string): string {
  const rec = ASSETS_BY_ID[assetId];
  if (!rec) throw new Error(`Missing asset in ASSET_MANIFEST: ${assetId}`);
  return rec.src;
}

export const SHOWROOM_LIGHTING_OPTIONS: readonly { id: LightingId; label: string; description: string }[] = [
  { id: "studio", label: "Museum Softbox", description: "Neutral architectural daylight balanced for true paint evaluation." },
  { id: "warm", label: "Amber Showroom Accent", description: "Low directional architectural lighting inside the charcoal concrete pavilion." },
] as const;

export const KTM_INDIA_CATALOG: readonly KtmBike[] = [
  {
    id: "rc-390",
    slug: "rc-390",
    name: "KTM RC 390",
    shortName: "RC 390",
    numeral: "RC",
    segment: "supersport",
    categoryDoors: ["street"],
    indiaStatus: "Active India Retail",
    showroomSlotIndex: 0,
    displacementCc: 373.27,
    powerPs: 43.5,
    torqueNm: 37,
    kerbWeightKg: 172,
    fuelCapacityL: 13.7,
    seatHeightMm: 835,
    wheelbaseMm: 1343,
    priceInr: 333395,
    priceLabelNote: "Ex-Showroom Delhi baseline reference (Standard / GP tier)",
    tagline: "Supersport chassis with GP-inspired aero fairing, Quickshifter+, and Cornering ABS.",
    summary:
      "Fully faired track weapon powered by a 373.27 cc liquid-cooled DOHC single, split steel-trellis frame, and lean-sensitive electronics.",
    highlights: ["Full Aero Fairing", "Cornering ABS & MTC", "Bi-Directional Quickshifter+", "5-inch TFT Display"],
    engine: "373.27 cc, 1-cyl, Liquid-cooled, DOHC",
    power: "43.5 PS @ 9,000 rpm",
    torque: "37 Nm @ 7,000 rpm",
    weight: "172 kg (kerb)",
    fuelCapacity: "13.7 L",
    seatHeight: "835 mm",
    transmission: "6-speed with PASC Slipper Clutch & Quickshifter+",
    brakes: "320 mm front / 230 mm rear disc, Bosch Cornering ABS",
    suspension: "WP APEX USD front forks & WP APEX monoshock",
    electronics: "Lean-sensitive Cornering ABS, Supermoto ABS, Motorcycle Traction Control, TFT",
    publishedIndiaColourways: ["GP Edition (Orange / Dark Galvano)", "Factory Racing Blue", "Electronic Orange"],
    defaultVariantId: "front-3q",
    gallery: [
      {
        id: "front-3q",
        label: "Three-Quarter Studio Trackframe",
        caption: "Real photograph of Gen-1 KTM RC 390 showing projector fascia and orange trellis chassis (Andrew Pons · CC0).",
        swatchHex: "#f4f2ee",
        assetId: "rc-390-main",
        src: resolveSrc("rc-390-main"),
        isCutout: false,
      },
      {
        id: "right-profile",
        label: "Right Side Chassis Profile",
        caption: "Full side elevation depicting trellis geometry, monoshock spring, and underbelly exhaust (Dennis Bratland · CC BY-SA 4.0).",
        swatchHex: "#ff6600",
        assetId: "rc-390-profile",
        src: resolveSrc("rc-390-profile"),
        isCutout: false,
      },
    ],
    photoTransparencyNote:
      "Photography shows authentic Gen-1 KTM RC 390 hardware (CC0 / CC BY-SA 4.0); specifications and pricing correspond to the active KTM India RC 390 listing.",
    specRows: [
      { label: "Engine", value: "373.27 cc DOHC Single" },
      { label: "Max Power", value: "43.5 PS @ 9,000 rpm" },
      { label: "Max Torque", value: "37 Nm @ 7,000 rpm" },
      { label: "Kerb Weight", value: "172 kg" },
      { label: "Fuel Tank", value: "13.7 L" },
      { label: "Seat Height", value: "835 mm" },
    ],
    sourceName: "KTM India Official / BikeWale India Spec",
    sourceUrl: "https://www.ktm.com/en-in/models/supersport/ktm-rc-390.html",
    verifiedDate: "2026-12-18",
  },
  {
    id: "ktm-390-duke",
    slug: "ktm-390-duke",
    name: "KTM 390 Duke",
    shortName: "390 Duke",
    numeral: "390",
    segment: "naked",
    categoryDoors: ["naked"],
    indiaStatus: "Active India Retail",
    showroomSlotIndex: 1,
    displacementCc: 349.32,
    powerPs: 41.5,
    torqueNm: 33.5,
    kerbWeightKg: 168.3,
    fuelCapacityL: 15,
    seatHeightMm: 800,
    wheelbaseMm: 1357,
    priceInr: 286924,
    priceLabelNote: "Ex-Showroom India baseline (349.32 cc spec; LC4c 399 cc Duke R listed separately in full index)",
    tagline: "Middleweight streetfighter with split steel-trellis chassis, Cornering ABS, and adjustable WP APEX.",
    summary:
      "Verified Indian-market naked platform combining agile urban geometry, TFT instrumentation, and ride-by-wire throttle response.",
    highlights: ["Chromium-Molybdenum Trellis", "WP APEX Open-Cartridge", "Supermoto & Cornering ABS", "15 L Steel Fuel Tank"],
    engine: "349.32 cc, 1-cyl, Liquid-cooled, DOHC",
    power: "41.5 PS @ 8,600 rpm",
    torque: "33.5 Nm @ 7,000 rpm",
    weight: "168.3 kg (kerb)",
    fuelCapacity: "15 L",
    seatHeight: "800 / 820 mm",
    transmission: "6-speed with PASC Slipper Clutch",
    brakes: "320 mm radial / 240 mm rear disc, Dual-Channel Cornering ABS",
    suspension: "43 mm WP APEX USD / Monoshock",
    electronics: "Ride Modes, Cornering ABS, Full TFT Connectivity",
    publishedIndiaColourways: ["Electronic Orange", "Atlantic Blue", "Dark Galvano / Silver Metallic"],
    defaultVariantId: "white-trellis",
    gallery: [
      {
        id: "white-trellis",
        label: "White & Orange Trellis Trim",
        caption: "Authentic Gen-2 KTM 390 Duke right profile with white subframe and orange engine guard (Riottoso · Public Domain).",
        swatchHex: "#f2efe9",
        assetId: "390-duke-white",
        src: resolveSrc("390-duke-white"),
        isCutout: false,
      },
      {
        id: "dark-concrete",
        label: "Matte Black & Orange Wheel Trim",
        caption: "Authentic matte black KTM 390 Duke left elevation highlighting full orange steel trellis (LoiR · CC BY-SA 4.0).",
        swatchHex: "#1c1d21",
        assetId: "390-duke-black",
        src: resolveSrc("390-duke-black"),
        isCutout: false,
      },
    ],
    photoTransparencyNote:
      "Includes two genuine Wikimedia Commons KTM 390 Duke photographs showing distinct real factory finishes without artificial recoloring.",
    specRows: [
      { label: "Engine", value: "349.32 cc DOHC Single" },
      { label: "Max Power", value: "41.5 PS @ 8,600 rpm" },
      { label: "Max Torque", value: "33.5 Nm @ 7,000 rpm" },
      { label: "Kerb Weight", value: "168.3 kg" },
      { label: "Fuel Tank", value: "15 L" },
      { label: "Seat Height", value: "800 / 820 mm" },
    ],
    sourceName: "KTM India Official / BikeWale",
    sourceUrl: "https://www.ktm.com/en-in/models/naked-bike/ktm-390-duke.html",
    verifiedDate: "2026-12-18",
  },
  {
    id: "ktm-390-adventure-r",
    slug: "ktm-390-adventure-r",
    name: "KTM 390 Adventure R",
    shortName: "390 Adv R",
    numeral: "390 R",
    segment: "adventure",
    categoryDoors: ["adventure", "enduro"],
    indiaStatus: "Active India Retail",
    showroomSlotIndex: 2,
    displacementCc: 398.63,
    powerPs: 46,
    torqueNm: 39,
    kerbWeightKg: 183,
    fuelCapacityL: 14.5,
    seatHeightMm: 880,
    wheelbaseMm: 1481,
    priceInr: 387868,
    priceLabelNote: "Ex-Showroom India baseline reference",
    tagline: "Hardcore LC4c travel enduro with 21/18 spoked wheels, rally windscreen, and aluminum skidplate.",
    summary:
      "Long-travel ADV flagship of the 399 cc LC4c family engineered for high-clearance mountain tracks and multi-surface expeditions.",
    highlights: ["398.63 cc LC4c Single", "21\" Front / 18\" Rear Spoked", "Long-Travel WP APEX Suspension", "Switchable Off-Road ABS"],
    engine: "398.63 cc LC4c, 1-cyl, 4-stroke DOHC",
    power: "46 PS @ 8,500 rpm",
    torque: "39 Nm",
    weight: "183 kg (kerb)",
    fuelCapacity: "14.5 L",
    seatHeight: "880 mm",
    transmission: "6-speed with Slipper Clutch",
    brakes: "Petal discs with switchable Off-Road ABS",
    suspension: "Long-travel adjustable WP APEX 43 mm USD & Offset Monoshock",
    electronics: "Off-Road / Street / Rain Modes, Off-Road MTC, Rally TFT Tower",
    publishedIndiaColourways: ["Signature Orange / Charcoal White R Livery"],
    defaultVariantId: "podium-3q",
    gallery: [
      {
        id: "podium-3q",
        label: "Exhibition Rally Tower Display",
        caption: "Authentic Gen-2 KTM 390 Adventure R exhibition bike showing WP forks, stacked LED headlamp, and aluminum sump guard (802xr · CC BY 4.0).",
        swatchHex: "#ff6600",
        assetId: "390-adventure-r-main",
        src: resolveSrc("390-adventure-r-main"),
        isCutout: false,
      },
      {
        id: "touring-panniers",
        label: "Full Pannier Configuration View",
        caption: "Alternate exhibition perspective showcasing KTM aluminum hard luggage rack integration (802xr · CC BY 4.0).",
        swatchHex: "#24262b",
        assetId: "390-adventure-r-alt",
        src: resolveSrc("390-adventure-r-alt"),
        isCutout: false,
      },
    ],
    photoTransparencyNote:
      "Photography captured on live exhibition floor showing exact Gen-2 KTM 390 Adventure R rally hardware.",
    specRows: [
      { label: "Engine", value: "398.63 cc LC4c Single" },
      { label: "Max Power", value: "46 PS" },
      { label: "Max Torque", value: "39 Nm" },
      { label: "Kerb Weight", value: "183 kg" },
      { label: "Fuel Tank", value: "14.5 L" },
      { label: "Seat Height", value: "880 mm" },
    ],
    sourceName: "KTM India Official / BikeWale",
    sourceUrl: "https://www.ktmindia.com/",
    verifiedDate: "2026-12-18",
  },
  {
    id: "350-exc-f",
    slug: "350-exc-f",
    name: "KTM 350 EXC-F Six Days",
    shortName: "350 EXC-F",
    numeral: "350",
    segment: "enduro",
    categoryDoors: ["enduro"],
    indiaStatus: "Competition / Track & Trail Import",
    showroomSlotIndex: 3,
    displacementCc: 349.7,
    powerPs: null,
    torqueNm: null,
    kerbWeightKg: 107,
    fuelCapacityL: 8.5,
    seatHeightMm: 963,
    wheelbaseMm: 1482,
    priceInr: 1295800,
    priceLabelNote: "Ex-Showroom India baseline reference (Competition / CBU)",
    tagline: "Official KTM AG factory studio machine — ultralight chromoly chassis built purely for hard enduro.",
    summary:
      "Direct factory-imported competition enduro machine with closed-cartridge WP XACT/XPLOR damping, Keihin EFI, and ~107 kg dry agility.",
    highlights: ["Official KTM AG Factory Cutout", "~107 kg Without Fuel", "WP XPLOR / PDS Architecture", "Chromoly Enduro Chassis"],
    engine: "349.7 cc, 1-cyl, 4-stroke DOHC (Keihin EFI)",
    power: "Not published (competition trim)",
    torque: "Not published (competition trim)",
    weight: "~107 kg (without fuel)",
    fuelCapacity: "8.5 L",
    seatHeight: "963 mm",
    transmission: "6-speed wide-ratio enduro gearbox",
    brakes: "Brembo 260 mm front / 220 mm rear wave discs",
    suspension: "WP XPLOR / XACT USD front & WP XPLOR PDS direct shock",
    electronics: "Map select, Traction Control & electric starter",
    publishedIndiaColourways: ["Six Days Championship Livery / Factory Orange & White"],
    defaultVariantId: "studio-cutout",
    gallery: [
      {
        id: "studio-cutout",
        label: "Official KTM AG Studio Cutout",
        caption: "VRTS-confirmed official KTM AG white-studio profile extracted cleanly onto dark showroom slate (KTM AG · CC BY-SA 4.0).",
        swatchHex: "#ff6600",
        assetId: "350-exc-f-studio",
        src: resolveSrc("350-exc-f-studio"),
        isCutout: true,
      },
      {
        id: "sixdays-profile",
        label: "ISDE Six Days Edition View",
        caption: "Authentic KTM 350 EXC-F Six Days profile with championship tank graphics and orange rim hoops (Y Sekiai · CC BY-SA 4.0).",
        swatchHex: "#f4f2ee",
        assetId: "350-exc-f-sixdays",
        src: resolveSrc("350-exc-f-sixdays"),
        isCutout: false,
      },
    ],
    photoTransparencyNote:
      "Official homologated peak power/torque figures are not published by KTM for this competition trim and remain explicitly marked 'Not published'.",
    specRows: [
      { label: "Engine", value: "349.7 cc DOHC Competition" },
      { label: "Max Power", value: "Not published (competition trim)" },
      { label: "Max Torque", value: "Not published (competition trim)" },
      { label: "Dry Weight", value: "~107 kg (without fuel)" },
      { label: "Fuel Tank", value: "8.5 L" },
      { label: "Seat Height", value: "963 mm" },
    ],
    sourceName: "KTM India CBU / Wikimedia KTM AG VRTS Studio",
    sourceUrl: "https://www.ktm.com/en-in.html",
    verifiedDate: "2026-12-18",
  },
  {
    id: "1290-super-adventure-s",
    slug: "1290-super-adventure-s",
    name: "KTM 1290 Super Adventure S",
    shortName: "1290 Adv",
    numeral: "1290",
    segment: "adventure",
    categoryDoors: ["touring", "adventure"],
    indiaStatus: "Limited Import (CBU)",
    showroomSlotIndex: 4,
    displacementCc: 1301,
    powerPs: 160,
    torqueNm: 138,
    kerbWeightKg: null,
    fuelCapacityL: 23,
    seatHeightMm: null,
    wheelbaseMm: 1557,
    priceInr: 2273900,
    priceLabelNote: "Ex-Showroom India CBU reference (Stock via flagship dealer confirmation)",
    tagline: "1,301 cc LC8 transcontinental flagship featuring radar cruise control and 23 L touring range.",
    summary:
      "Top-tier V-twin touring platform imported in limited CBU allocations, pairing 160 PS performance with adaptive Bosch electronics.",
    highlights: ["1,301 cc LC8 75° V-Twin", "160 PS / 138 Nm", "WP Semi-Active Suspension", "23 L Saddle Tank"],
    engine: "1,301 cc LC8 75° V-twin, Liquid-cooled",
    power: "160 PS @ 9,000 rpm",
    torque: "138 Nm @ 6,500 rpm",
    weight: "Not published (India CBU sheet; 220 kg dry intl ref)",
    fuelCapacity: "23 L",
    seatHeight: "Not published (India CBU sheet)",
    transmission: "6-speed PASC Slipper Clutch",
    brakes: "Dual 320 mm Brembo 4-piston radial calipers, Cornering ABS",
    suspension: "WP APEX SAT semi-active damping",
    electronics: "Bosch Radar Adaptive Cruise, 7-inch TFT, MTC & Cornering ABS",
    publishedIndiaColourways: ["Orange / Gray Metallic (S Trim CBU)"],
    defaultVariantId: "studio-cutout-r",
    gallery: [
      {
        id: "studio-cutout-r",
        label: "KTM AG Studio Cutout (1290 Adv R Ref)",
        caption: "Official VRTS-confirmed KTM AG white-studio image of the twin-platform 1290 Super Adventure R (KTM AG · CC BY-SA 4.0).",
        swatchHex: "#ff6600",
        assetId: "1290-super-adventure-studio",
        src: resolveSrc("1290-super-adventure-studio"),
        isCutout: true,
      },
      {
        id: "touring-luggage",
        label: "Transcontinental Luggage Setup",
        caption: "Real KTM 1290 Super Adventure outfitted with touring panniers and crash protection (Cjp24 · CC BY-SA 4.0).",
        swatchHex: "#f4f2ee",
        assetId: "1290-super-adventure-touring",
        src: resolveSrc("1290-super-adventure-touring"),
        isCutout: false,
      },
    ],
    photoTransparencyNote:
      "Showroom cutout displays official KTM AG VRTS photography of the twin-chassis 1290 Super Adventure R platform; specs and pricing reflect the India CBU 1290 Super Adventure S allocation.",
    specRows: [
      { label: "Engine", value: "1,301 cc LC8 V-Twin" },
      { label: "Max Power", value: "160 PS @ 9,000 rpm" },
      { label: "Max Torque", value: "138 Nm @ 6,500 rpm" },
      { label: "Weight", value: "Not published (India CBU)" },
      { label: "Fuel Tank", value: "23 L" },
      { label: "Seat Height", value: "Not published (India CBU)" },
    ],
    sourceName: "KTM India CBU / BikeWale / Wikimedia KTM AG VRTS",
    sourceUrl: "https://www.ktm.com/en-in.html",
    verifiedDate: "2026-12-18",
  },
  {
    id: "1390-super-duke-r",
    slug: "1390-super-duke-r",
    name: "KTM 1390 Super Duke R",
    shortName: "1390 Super Duke",
    numeral: "1390",
    segment: "naked",
    categoryDoors: ["naked"],
    indiaStatus: "Limited Import (CBU)",
    showroomSlotIndex: null,
    displacementCc: 1350,
    powerPs: 190,
    torqueNm: 145,
    kerbWeightKg: 210,
    fuelCapacityL: 17.5,
    seatHeightMm: null,
    wheelbaseMm: 1491,
    priceInr: 2295800,
    priceLabelNote: "Ex-Showroom India CBU reference",
    tagline: "1,350 cc LC8 hyper-naked flagship delivering 190 PS and 145 Nm of twin-cylinder torque.",
    summary:
      "Flagship KTM hyper-naked machine with 1,350 cc LC8 V-twin cam-shift valve timing, radial Brembo Stylema braking, and telemetry electronics.",
    highlights: ["1,350 cc LC8 V-Twin", "190 PS / 145 Nm", "Brembo Stylema Calipers", "Carbon / Track CBU Reference"],
    engine: "1,350 cc LC8 75° V-twin, Liquid-cooled",
    power: "190 PS @ 10,000 rpm",
    torque: "145 Nm @ 8,000 rpm",
    weight: "210 kg (kerb)",
    fuelCapacity: "17.5 L",
    seatHeight: "Not published (India CBU ref)",
    transmission: "6-speed PASC Slipper Clutch",
    brakes: "Dual 320 mm Brembo Stylema 4-piston calipers, MCS master cylinder",
    suspension: "48 mm WP APEX / WP APEX Pro Flagship Series",
    electronics: "Track & Performance Modes, Wheelie Control, Engine Brake Control",
    publishedIndiaColourways: ["30th Anniversary Factory Orange / Black Matte (CBU Allocation)"],
    defaultVariantId: "rr-track-display",
    gallery: [
      {
        id: "rr-track-display",
        label: "1390 Super Duke RR Track Detail",
        caption: "Authentic carbon-clad KTM 1390 Super Duke RR exhibition photograph highlighting WP forks and Stylema calipers (802xr · CC BY 4.0).",
        swatchHex: "#202227",
        assetId: "1390-super-duke-rr-track",
        src: resolveSrc("1390-super-duke-rr-track"),
        isCutout: false,
      },
      {
        id: "1290-se-lineage",
        label: "LC8 Super Duke Heritage Studio Ref",
        caption: "Official KTM AG VRTS studio cutout of the predecessor 1290 Super Duke R Special Edition showing LC8 chassis lineage (KTM AG · CC BY-SA 4.0).",
        swatchHex: "#ff6600",
        assetId: "1290-super-duke-se-studio",
        src: resolveSrc("1290-super-duke-se-studio"),
        isCutout: true,
      },
    ],
    photoTransparencyNote:
      "Lead image shows an authentic KTM 1390 Super Duke RR Track carbon exhibition display; secondary studio image is transparently labeled as the predecessor 1290 Super Duke R Special Edition.",
    specRows: [
      { label: "Engine", value: "1,350 cc LC8 V-Twin" },
      { label: "Max Power", value: "190 PS @ 10,000 rpm" },
      { label: "Max Torque", value: "145 Nm @ 8,000 rpm" },
      { label: "Kerb Weight", value: "210 kg" },
      { label: "Fuel Tank", value: "17.5 L" },
      { label: "Seat Height", value: "Not published (India CBU)" },
    ],
    sourceName: "KTM India CBU / Wikimedia 802xr",
    sourceUrl: "https://www.ktm.com/en-in.html",
    verifiedDate: "2026-12-18",
  },
  {
    id: "ktm-rc-200",
    slug: "ktm-rc-200",
    name: "KTM RC 200",
    shortName: "RC 200",
    numeral: "RC 200",
    segment: "supersport",
    categoryDoors: ["street"],
    indiaStatus: "Active India Retail",
    showroomSlotIndex: null,
    displacementCc: 199.5,
    powerPs: 25,
    torqueNm: 19.2,
    kerbWeightKg: 160,
    fuelCapacityL: 13.7,
    seatHeightMm: 835,
    wheelbaseMm: 1343,
    priceInr: 232507,
    priceLabelNote: "Ex-Showroom India baseline reference (Standard / GP Edition)",
    tagline: "199.5 cc DOHC supersport trainer blending crisp clip-on feedback and Supermoto ABS.",
    summary:
      "Accessible Indian supersport built around a high-revving 199.5 cc liquid-cooled single with split steel-trellis chassis.",
    highlights: ["199.5 cc DOHC Engine", "Split Steel-Trellis Frame", "ByBre Radial Caliper", "13.7 L Steel Fuel Tank"],
    engine: "199.5 cc, 1-cyl, Liquid-cooled, DOHC",
    power: "25 PS @ 10,000 rpm",
    torque: "19.2 Nm @ 8,000 rpm",
    weight: "160 kg (kerb)",
    fuelCapacity: "13.7 L",
    seatHeight: "835 mm",
    transmission: "6-speed",
    brakes: "320 mm front / 230 mm rear disc, Supermoto ABS",
    suspension: "WP APEX 43 mm USD / Monoshock",
    electronics: "LCD / Supermoto Dual-Channel ABS",
    publishedIndiaColourways: ["GP Edition (Blue / Orange)", "Metallic Silver / Black"],
    defaultVariantId: "podium-profile",
    gallery: [
      {
        id: "podium-profile",
        label: "Showroom Plinth Profile",
        caption: "Real KTM RC 200 display motorcycle on KTM exhibition plinth showing full fairing and orange alloys (F1fans · CC BY 3.0).",
        swatchHex: "#ff6600",
        assetId: "rc-200-main",
        src: resolveSrc("rc-200-main"),
        isCutout: false,
      },
      {
        id: "front-road",
        label: "Front Twin-Projector Angle",
        caption: "Authentic front view of the KTM RC 200 supersport windscreen and projector setup (Kabu Sawsaw · CC BY 4.0).",
        swatchHex: "#1c1d21",
        assetId: "rc-200-front",
        src: resolveSrc("rc-200-front"),
        isCutout: false,
      },
    ],
    photoTransparencyNote: "Authentic Wikimedia Commons KTM RC 200 exhibition and road photographs.",
    specRows: [
      { label: "Engine", value: "199.5 cc DOHC Single" },
      { label: "Max Power", value: "25 PS @ 10,000 rpm" },
      { label: "Max Torque", value: "19.2 Nm @ 8,000 rpm" },
      { label: "Kerb Weight", value: "160 kg" },
      { label: "Fuel Tank", value: "13.7 L" },
      { label: "Seat Height", value: "835 mm" },
    ],
    sourceName: "KTM India Official / BikeWale",
    sourceUrl: "https://www.ktm.com/en-in/models/supersport/ktm-rc-200.html",
    verifiedDate: "2026-12-18",
  },
  {
    id: "ktm-200-duke",
    slug: "ktm-200-duke",
    name: "KTM 200 Duke",
    shortName: "200 Duke",
    numeral: "200",
    segment: "naked",
    categoryDoors: ["naked"],
    indiaStatus: "Active India Retail",
    showroomSlotIndex: null,
    displacementCc: 199.5,
    powerPs: 25,
    torqueNm: 19.3,
    kerbWeightKg: 159,
    fuelCapacityL: 13.5,
    seatHeightMm: 822,
    wheelbaseMm: 1357,
    priceInr: 207140,
    priceLabelNote: "Ex-Showroom India baseline reference",
    tagline: "India's benchmark 200 cc streetfighter pairing 25 PS DOHC punch with razor trellis handling.",
    summary:
      "Verified Active India Retail Duke combining exposed lightweight steel-trellis engineering, USD WP forks, and everyday city agility.",
    highlights: ["25 PS @ 10,000 rpm", "159 kg Kerb Balance", "Indian-Spec Dual ABS", "Exposed Steel Trellis"],
    engine: "199.5 cc, 1-cyl, Liquid-cooled, DOHC",
    power: "25 PS @ 10,000 rpm",
    torque: "19.3 Nm @ 8,000 rpm",
    weight: "159 kg (kerb)",
    fuelCapacity: "13.5 L",
    seatHeight: "822 mm",
    transmission: "6-speed",
    brakes: "300 mm radial / 230 mm rear disc, Supermoto ABS",
    suspension: "WP APEX 43 mm USD / Monoshock",
    electronics: "Supermoto Mode ABS, LCD/TFT cluster",
    publishedIndiaColourways: ["Electronic Orange / Black", "Dark Galvano / Silver Metallic"],
    defaultVariantId: "orange-india",
    gallery: [
      {
        id: "orange-india",
        label: "Indian-Spec Electronic Orange",
        caption: "Real Kerala-registered KTM 200 Duke photographed in daylight Orange/Black factory livery (Harikrishnank8089 · CC BY-SA 4.0).",
        swatchHex: "#ff6600",
        assetId: "200-duke-orange",
        src: resolveSrc("200-duke-orange"),
        isCutout: false,
      },
      {
        id: "white-galvano",
        label: "Electronic White / Orange Wheels",
        caption: "Real KTM 200 Duke in White/Galvano tank paint with bright orange wheels (Subjekt666 · CC BY-SA 4.0).",
        swatchHex: "#f4f2ee",
        assetId: "200-duke-white",
        src: resolveSrc("200-duke-white"),
        isCutout: false,
      },
    ],
    photoTransparencyNote: "Features authentic Indian-spec KL registration KTM 200 Duke plus verified White factory livery photo.",
    specRows: [
      { label: "Engine", value: "199.5 cc DOHC Single" },
      { label: "Max Power", value: "25 PS @ 10,000 rpm" },
      { label: "Max Torque", value: "19.3 Nm @ 8,000 rpm" },
      { label: "Kerb Weight", value: "159 kg" },
      { label: "Fuel Tank", value: "13.5 L" },
      { label: "Seat Height", value: "822 mm" },
    ],
    sourceName: "KTM India Official / BikeDekho",
    sourceUrl: "https://www.ktm.com/en-in/models/naked-bike/ktm-200-duke.html",
    verifiedDate: "2026-12-18",
  },
] as const;

// Additional KTM India models verified in spec database without unique non-duplicated photography in the local CC bundle
export const ADDITIONAL_KTM_INDIA_SPECS: readonly AdditionalIndiaModelRef[] = [
  {
    name: "KTM 160 Duke",
    segment: "Naked · Active India Retail",
    indiaStatus: "Active India Retail (LCD / TFT)",
    referencePriceInr: 183581,
    engine: "164.2 cc SOHC · 19 PS · 15.5 Nm",
    sourceUrl: "https://www.ktm.com/en-in/models.html",
  },
  {
    name: "KTM RC 160",
    segment: "Supersport · Active India Retail",
    indiaStatus: "Active India Retail",
    referencePriceInr: 201014,
    engine: "164.2 cc SOHC · 18.73 PS · 15.5 Nm",
    sourceUrl: "https://www.ktm.com/en-in/models.html",
  },
  {
    name: "KTM 250 Duke",
    segment: "Naked · Active India Retail",
    indiaStatus: "Active India Retail",
    referencePriceInr: 227622,
    engine: "249 cc SOHC · 31 PS · 25 Nm",
    sourceUrl: "https://www.ktm.com/en-in/models.html",
  },
  {
    name: "KTM 250 Adventure",
    segment: "Adventure · Active India Retail",
    indiaStatus: "Active India Retail",
    referencePriceInr: 253621,
    engine: "248.76 cc DOHC · 31 PS · 25 Nm",
    sourceUrl: "https://www.ktm.com/en-in/models.html",
  },
  {
    name: "KTM 390 Enduro R",
    segment: "Enduro · Active India Retail",
    indiaStatus: "Active India Retail (860 mm India-Spec)",
    referencePriceInr: 339227,
    engine: "398.63 cc LC4c · 46 PS · 39 Nm",
    sourceUrl: "https://www.ktm.com/en-in/models/enduro.html",
  },
  {
    name: "KTM 390 Duke R (LC4c 399 cc)",
    segment: "Naked · Active India Retail",
    indiaStatus: "Active India Retail",
    referencePriceInr: 348674,
    engine: "398.63 cc LC4c · 46 PS · 39 Nm",
    sourceUrl: "https://www.ktm.com/en-in/models/naked-bike/ktm-390-duke.html",
  },
  {
    name: "KTM 390 Adventure X / S",
    segment: "Adventure · Active India Retail",
    indiaStatus: "Active India Retail",
    referencePriceInr: 351195,
    engine: "398.63 cc LC4c · 46 PS · 39 Nm",
    sourceUrl: "https://www.ktmindia.com/",
  },
] as const;

export const SHOWROOM_BIKES: readonly KtmBike[] = KTM_INDIA_CATALOG.filter(
  (b) => b.showroomSlotIndex !== null
).sort((a, b) => (a.showroomSlotIndex ?? 0) - (b.showroomSlotIndex ?? 0));

export const BIKES_BY_ID: Record<BikeId, KtmBike> = Object.fromEntries(
  KTM_INDIA_CATALOG.map((bike) => [bike.id, bike])
) as Record<BikeId, KtmBike>;

export interface CategoryDoorSpec {
  readonly id: TypeDoorCategoryId;
  readonly label: string;
  readonly description: string;
  readonly bikeIds: readonly BikeId[];
}

export const CATEGORY_DOORS: readonly CategoryDoorSpec[] = [
  {
    id: "adventure",
    label: "Adventure",
    description:
      "Rally-tower ergonomics, 21/18 spoked geometry, and long-travel WP APEX hardware built for Ladakh passes and broken tarmac.",
    bikeIds: ["ktm-390-adventure-r", "1290-super-adventure-s"],
  },
  {
    id: "naked",
    label: "Naked",
    description:
      "Exposed chromium-molybdenum trellis engineering from the 200 & 390 Duke streets up to the 1,350 cc LC8 Super Duke R.",
    bikeIds: ["ktm-390-duke", "ktm-200-duke", "1390-super-duke-r"],
  },
  {
    id: "enduro",
    label: "Enduro",
    description:
      "Competition-bred 350 EXC-F and dual-sport LC4c hardware engineered for extreme ground clearance and off-tarmac endurance.",
    bikeIds: ["350-exc-f", "ktm-390-adventure-r"],
  },
  {
    id: "street",
    label: "Supersport",
    description:
      "Full fairing aerodynamics, clip-on steering feedback, and track-calibrated electronics across RC 390 and RC 200.",
    bikeIds: ["rc-390", "ktm-rc-200"],
  },
  {
    id: "touring",
    label: "Touring",
    description:
      "High-output LC8 V-twin range with adaptive Bosch radar tech and semi-active damping on the CBU 1290 Super Adventure S.",
    bikeIds: ["1290-super-adventure-s"],
  },
] as const;
