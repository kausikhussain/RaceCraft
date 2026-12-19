import { ASSETS_BY_ID } from "./assetManifest";

export type SectionId =
  | "home"
  | "bikes"
  | "riders"
  | "types"
  | "engineering"
  | "blogs"
  | "trade"
  | "contact";

export interface NavItem {
  id: SectionId;
  label: string;
  href: string;
  num: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: "home", label: "Home", href: "/#home", num: "01" },
  { id: "bikes", label: "Bikes", href: "/#bikes", num: "02" },
  { id: "riders", label: "Exhibition", href: "/#riders", num: "03" },
  { id: "types", label: "Categories", href: "/#types", num: "04" },
  { id: "engineering", label: "Engineering", href: "/#engineering", num: "05" },
  { id: "blogs", label: "Archives", href: "/#blogs", num: "06" },
  { id: "trade", label: "Exchange", href: "/#trade", num: "07" },
  { id: "contact", label: "Contact", href: "/#contact", num: "08" },
] as const;

export interface RouteItem {
  href: string;
  label: string;
  description: string;
}

export const PLATFORM_ROUTES: readonly RouteItem[] = [
  { href: "/models", label: "Photographed Models", description: "5 active retail & 3 CBU flagships with authentic imagery + spec directory" },
  { href: "/compare", label: "Compare Bikes", description: "Side-by-side KTM specification comparison" },
  { href: "/pricing", label: "Ex-Showroom Guide", description: "State-by-state reference pricing & official KTM on-road portal" },
  { href: "/archives", label: "Editorial Archives", description: "Verified motorsport, R&D and chassis stories with Commons records" },
  { href: "/dealers", label: "Dealer Locator", description: "Official KTM India showroom directory & enquiry concierge" },
  { href: "/ownership", label: "Ownership & Care", description: "Genuine OEM parts, maintenance guidance, and trade-in callbacks" },
  { href: "/experiences", label: "Pro-XP & Track", description: "Official KTM India academy & ride schedule directories" },
  { href: "/legal", label: "Disclosure & Credits", description: "Independent portfolio status, privacy policy & CC image licenses" },
] as const;

export const OFFICIAL_KTM_LINKS = {
  home: "https://www.ktm.com/en-in.html",
  models: "https://www.ktm.com/en-in/models.html",
  onRoadPrice: "https://www.ktm.com/en-in/on-road-price.html",
  bookTestRide: "https://www.ktm.com/en-in/book-a-test-ride.html",
  findDealer: "https://www.ktm.com/en-in/find-a-dealer.html",
  proXp: "https://www.ktm.com/en-in/ktm-pro-xp.html",
} as const;

export const SITE_IDENTITY = {
  brandName: "KTM BIKEVILLE",
  subtitle: "KTM India Photographic Showroom Concept",
  city: "India · Bengaluru Reference",
  disclaimer:
    "Independent digital portfolio concept showcasing publicly documented KTM India models and openly licensed photography. Not affiliated with, authorized by, or endorsed by KTM AG or Bajaj Auto Limited.",
  pricingNotice:
    "Ex-showroom prices are baseline Indian reference figures verified on 2026-12-18 from KTM India portals. Final city on-road prices depend on state RTO tax, registration fees, and insurance.",
} as const;

export interface HeroBeat {
  start: number;
  end: number;
  eyebrow: string;
  title: string;
  body: string;
}

export const HERO_BEATS: readonly HeroBeat[] = [
  {
    start: 0,
    end: 0.25,
    eyebrow: "Architectural Concept Render · Independent Showcase",
    title: "READY TO RACE",
    body: "Scroll to step from the dusk exterior concept render into the showroom floor and explore verified KTM India machines.",
  },
  {
    start: 0.25,
    end: 0.55,
    eyebrow: "Mattighofen & Pune Architecture",
    title: "ENGINEERED TO EXCITE",
    body: "Laser-cut chromium-molybdenum trellis frames, WP suspension kinematics, and documented DOHC & LC8 platforms.",
  },
  {
    start: 0.55,
    end: 0.85,
    eyebrow: "Naked · Supersport · Adventure · Enduro",
    title: "BUILT FOR REAL ROADS",
    body: "Verified Indian retail specifications paired exclusively with authentic, attributed motorcycle photography.",
  },
  {
    start: 0.85,
    end: 1.0,
    eyebrow: "Transparent Ex-Showroom Reference",
    title: "ENTER THE SHOWROOM",
    body: "Every model inspected below uses real studio or field photography alongside verified KTM India specification records.",
  },
] as const;

export const HERO_HIGHLIGHTS = [
  { label: "Active India Retail (Photographed)", value: "5", suffix: "models" },
  { label: "Limited CBU Flagships (Photographed)", value: "3", suffix: "imports" },
  { label: "Published India Retail Index", value: "12+", suffix: "verified" },
] as const;

export const OFFERS_STRIP = [
  "AUTHENTIC CC-LICENSED & KTM AG STUDIO PHOTOGRAPHY",
  "5 ACTIVE INDIA RETAIL ICONS + 3 CBU FLAGSHIPS",
  "EX-SHOWROOM INDIA REFERENCES VERIFIED 2026-12-18",
  "DIRECT ROUTING TO KTM.COM/EN-IN OFFICIAL DEALERS & PRO-XP",
] as const;

export interface EditorialDispatch {
  readonly id: string;
  readonly slug: string;
  readonly category: string;
  readonly eventLabel: string;
  readonly subtitle: string;
  readonly title: string;
  readonly location: string;
  readonly dateLabel: string;
  readonly assetId: string;
  readonly src: string;
  readonly photographer: string;
  readonly license: string;
  readonly sourceUrl: string;
  readonly bikeId: "rc-390" | "350-exc-f" | "1390-super-duke-r" | "ktm-rc-200" | "ktm-390-adventure-r";
  readonly bikeMatchNote: string;
  readonly summary: string;
  readonly articleParagraphs: readonly string[];
  readonly technicalFocus: readonly { label: string; detail: string }[];
}

function edSrc(id: string): string {
  return ASSETS_BY_ID[id]?.src ?? "";
}

export const EDITORIAL_DISPATCHES: readonly EditorialDispatch[] = [
  {
    id: "rc16-factory-paddock",
    slug: "rc16-factory-paddock",
    category: "Factory MotoGP",
    eventLabel: "VRTS · KTM AG",
    subtitle: "Factory Paddock Aerodynamics & Tubular Steel Philosophy",
    title: "Red Bull KTM RC16 Paddock Preparation",
    location: "KTM Factory Racing Garage",
    dateLabel: "Verified Wikimedia Archive",
    assetId: "motogp-rc16-paddock",
    src: edSrc("motogp-rc16-paddock"),
    photographer: "KTM AG",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:KTM_MotoGP-Maschinen.jpg",
    bikeId: "rc-390",
    bikeMatchNote: "Related Supersport Lineage: KTM RC 390",
    summary:
      "Official KTM AG photograph capturing twin Red Bull KTM RC16 prototypes inside the race paddock—highlighting aerodynamic bodywork and tubular frame heritage shared down to KTM road supersports.",
    articleParagraphs: [
      "Photographed inside the Red Bull KTM Factory Racing pit garage, this official KTM AG archive image documents paired KTM RC16 prototypes undergoing paddock setup before track sessions.",
      "While MotoGP prototype engineering operates in a bespoke class, KTM uniquely preserved tubular steel-trellis frame philosophy alongside WP Factory suspension architecture—design language directly echoed in street machines like the KTM RC 390 and RC 200 sold across India.",
      "Deep front nose intakes, tightly wrapped side fairings for high-speed airflow management, and exposed caliper cooling paths visible on the RC16 underline how wind-tunnel race priorities trickle down into road-homologated supersport bodywork."
    ],
    technicalFocus: [
      { label: "Chassis Philosophy", detail: "Steel-trellis torsional flex tuning alongside WP Factory damping" },
      { label: "Aero Integration", detail: "Wind-sculpted fairing side ducts and compact ram-air intake geometry" },
      { label: "India Lineup Link", detail: "KTM RC 390 (373.27 cc DOHC · 43.5 PS) & KTM RC 200" },
    ],
  },
  {
    id: "french-enduro-stage",
    slug: "french-enduro-stage",
    category: "Enduro Competition",
    eventLabel: "Ch. de France 2018",
    subtitle: "Special-Test Traction & Long-Travel Balance",
    title: "French Enduro Championship — Stage 4 (#310)",
    location: "French Enduro Stage (CC0)",
    dateLabel: "2018",
    assetId: "enduro-championship",
    src: edSrc("enduro-championship"),
    photographer: "Benoit Prieur",
    license: "CC0 Public Domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:French_Enduro_Championship_2018_(4th_stage)_-_11.JPG",
    bikeId: "350-exc-f",
    bikeMatchNote: "Matched Competition Lineage: KTM 350 EXC-F Six Days",
    summary:
      "Live competition enduro photograph from the 4th stage of the 2018 French Enduro Championship demonstrating long-travel WP fork extension and off-road balance.",
    articleParagraphs: [
      "Captured on stage during the 2018 French Enduro Championship by photographer Benoit Prieur (CC0 Public Domain), machine #310 demonstrates real-world weight transfer as the rider crests an unpaved special test.",
      "Competition enduro platforms like the KTM 350 EXC-F combine roughly 107 kg dry weight with long-travel WP XPLOR suspension and a direct-linked PDS rear shock, keeping bottoming clearance predictable without rear linkage snagging.",
      "In the verified KTM India competition & trail catalog, the 350 EXC-F Six Days carries this exact single-track priority alongside domestic road-legal models like the KTM 390 Adventure R and 390 Enduro R."
    ],
    technicalFocus: [
      { label: "Rear Architecture", detail: "Direct PDS shock layout eliminates hanging linkage brackets over rocks" },
      { label: "Mass Distribution", detail: "~107 kg dry enduro chassis prioritized for rider leverage" },
      { label: "India Lineup Link", detail: "KTM 350 EXC-F Six Days (Competition Import) & 390 Adventure R" },
    ],
  },
  {
    id: "goodwood-fmx-2025",
    slug: "goodwood-fmx-2025",
    category: "Freestyle Motocross",
    eventLabel: "Goodwood FOS 2025",
    subtitle: "High-Amplitude Suspension & Chromoly Frame Loads",
    title: "Freestyle Motocross Air at Goodwood 2025",
    location: "West Sussex, UK (CC BY 4.0)",
    dateLabel: "2025",
    assetId: "goodwood-fmx-2025",
    src: edSrc("goodwood-fmx-2025"),
    photographer: "Mark from Brighton",
    license: "CC BY 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Goodwood_Festival_of_Speed_2025_(54973201273).jpg",
    bikeId: "350-exc-f",
    bikeMatchNote: "Dirt Chassis Reference: KTM Off-Road Series",
    summary:
      "Verified action capture from Goodwood Festival of Speed 2025 showing extreme suspension recovery demands met by KTM chromoly dirt frames.",
    articleParagraphs: [
      "Photographed at the 2025 Goodwood Festival of Speed in West Sussex, UK, this freestyle motocross sequence highlights the structural and damping margins built into modern KTM dirt frames.",
      "During high-arc ramp launches and steep dirt landings, hydro-formed chromium-molybdenum main frame tubes work in concert with forged steering heads and large-diameter USD forks to absorb severe vertical impacts without torsional snap.",
      "Every off-road and dual-sport KTM platform builds upward from those same metallurgy standards."
    ],
    technicalFocus: [
      { label: "Frame Material", detail: "Laser-cut hydro-formed CrMo steel frame tubes with robotized welds" },
      { label: "Touchdown Control", detail: "Progressive hydraulic stop damping prevents metal-on-metal bottoming" },
      { label: "India Lineup Link", detail: "KTM Off-Road Competition Range & Adventure R Long-Travel Series" },
    ],
  },
  {
    id: "catalunya-moto3-ktm",
    slug: "catalunya-moto3-ktm",
    category: "Road Racing",
    eventLabel: "Barcelona-Catalunya",
    subtitle: "Lean-Angle Ergonomics & Lightweight Single Agility",
    title: "KTM Moto3 Aero Tuck — Catalunya GP",
    location: "Circuit de Barcelona-Catalunya",
    dateLabel: "2019",
    assetId: "catalunya-moto3-ktm",
    src: edSrc("catalunya-moto3-ktm"),
    photographer: "Thibaut Fontaine",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Celestino_Vietti_Catalunya_2019.jpg",
    bikeId: "ktm-rc-200",
    bikeMatchNote: "Junior Supersport Philosophy: KTM RC 200 / RC 390",
    summary:
      "High-speed pan photograph from Moto3 qualifying in Catalunya, showcasing full-fairing rider ergonomics mirrored by KTM India's RC series.",
    articleParagraphs: [
      "Captured at Circuit de Barcelona-Catalunya in 2019 by motorsport photographer Thibaut Fontaine, Celestino Vietti's KTM Moto3 entry demonstrates textbook single-cylinder road-racing geometry.",
      "Minimal frontal width, aggressive clip-on ergonomics, and compact mass centralization allow lightweight single-cylinder Grand Prix machines to sustain extreme mid-corner velocity—principles carried straight into KTM's street-legal RC 200 and RC 390 supersports.",
      "Riders transitioning into track days on the KTM RC 200 experience that narrow tank-knee pocket and front-wheel feel at approachable street displacements."
    ],
    technicalFocus: [
      { label: "Rider Triangle", detail: "Clip-on steering position paired with sculpted narrow tank knee recesses" },
      { label: "Corner Entry", detail: "Short wheelbase (1,343 mm on RC series) sharpens quick direction changes" },
      { label: "India Lineup Link", detail: "KTM RC 200 (199.5 cc · 25 PS) & KTM RC 390" },
    ],
  },
  {
    id: "rc-8c-carbon-track",
    slug: "rc-8c-carbon-track",
    category: "Track Hardware",
    eventLabel: "Track Special",
    subtitle: "Carbon Aero Winglets & Brembo Stylema Architecture",
    title: "KTM RC 8C Lightweight Track Machine",
    location: "Showroom Floor Display",
    dateLabel: "Verified Wikimedia Archive",
    assetId: "rc-8c-track",
    src: edSrc("rc-8c-track"),
    photographer: "Kawasaki ninja 400",
    license: "CC0 Public Domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:KTM_RC_8C.jpg",
    bikeId: "1390-super-duke-r",
    bikeMatchNote: "Track Flagship Counterpart: KTM 1390 Super Duke R",
    summary:
      "Hand-built twin-cylinder KTM track motorcycle showcasing carbon-reinforced aerodynamic winglets, Brembo Stylema calipers, and WP Pro suspension.",
    articleParagraphs: [
      "Photographed up close on display (CC0 Public Domain), the limited-production KTM RC 8C distills pure circuit engineering: Kevlar/carbon bodywork, aero front winglets, Brembo Stylema radial monobloc calipers, and WP APEX Pro components.",
      "For Indian road and track enthusiasts looking at KTM's high-displacement tier, the limited-import CBU KTM 1390 Super Duke R pairs Brembo Stylema hardware and flagship LC8 twin-cylinder engineering in a brutal 190 PS naked package.",
      "Notice the exposed braided brake lines, lightweight Dymag/forged wheel tolerances, and clean quick-release panel fasteners designed strictly around paddock service speed."
    ],
    technicalFocus: [
      { label: "Braking System", detail: "Dual 320 mm rotors matched with Brembo Stylema radial calipers" },
      { label: "Aero Downforce", detail: "Carbon front fairing wings stabilize front-end load under acceleration" },
      { label: "India Lineup Link", detail: "KTM 1390 Super Duke R (CBU · 1,350 cc LC8 · 190 PS)" },
    ],
  },
  {
    id: "mattighofen-rnd-facility",
    slug: "mattighofen-rnd-facility",
    category: "R&D Engineering",
    eventLabel: "Austria Campus",
    subtitle: "Inside KTM AG's Austrian Development Campus",
    title: "KTM Entwicklungszentrum R&D Mattighofen",
    location: "Mattighofen, Austria",
    dateLabel: "VRTS Archive",
    assetId: "mattighofen-rnd",
    src: edSrc("mattighofen-rnd"),
    photographer: "KTM AG",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:KTM_Entwicklungszentrum_Mattighofen.jpg",
    bikeId: "ktm-390-adventure-r",
    bikeMatchNote: "Verified Origin: All KTM LC4c & LC8 Platforms",
    summary:
      "Official architectural view of KTM AG's engineering center in Mattighofen where chassis kinematics, engines, and Bosch rider electronics are developed.",
    articleParagraphs: [
      "This VRTS-confirmed KTM AG photograph shows the Entwicklungszentrum (Research & Development Center) at Mattighofen in Upper Austria.",
      "Chassis kinematics, LC4c and LC8 engine thermals, emission calibration, and Bosch lean-sensitive electronics software are engineered here before global production and Bajaj-partnered Pune manufacturing scale-up.",
      "Platforms ranging from the India-manufactured 390 Adventure R and 390 Duke to Austria-built CBU 1290 Super Adventure S and 1390 Super Duke R share telemetry validation workflows anchored at this facility."
    ],
    technicalFocus: [
      { label: "Electronics Calibration", detail: "Bosch Cornering ABS, Supermoto / Off-Road modes & Quickshifter+ logic" },
      { label: "Global Manufacturing", detail: "Austrian R&D specification paired with Bajaj-KTM Pune industrial scale" },
      { label: "India Lineup Link", detail: "KTM 390 Adventure R, 390 Duke & Entire LC4c Family" },
    ],
  },
] as const;

export const ENGINEERING_PILLARS = [
  {
    id: "chassis",
    eyebrow: "01 · Frame Architecture",
    title: "Laser-Cut Chromoly Steel Trellis",
    summary:
      "Rather than rigid perimeter spars, KTM pairs tuned steel-trellis main tubes with a cast aluminum subframe for predictable corner-entry flex feedback across Duke, RC, and Adventure chassis.",
    models: ["KTM RC 390", "KTM 390 Duke", "KTM 390 Adventure R", "KTM 1390 Super Duke R"],
    assetId: "motogp-rc16-detail",
    src: edSrc("motogp-rc16-detail"),
    credit: "Rainmaker47 · CC BY-SA 4.0 (KTM RC16 Trellis & Brembo Detail)",
    sourceUrl: "https://www.ktm.com/en-in/models.html",
  },
  {
    id: "suspension",
    eyebrow: "02 · Suspension Kinematics",
    title: "WP APEX & XPLOR Damping Architecture",
    summary:
      "43 mm USD WP APEX open-cartridge forks and monoshocks equip street and travel models, while competition EXC-F machines deploy long-travel WP XPLOR / PDS suspension.",
    models: ["KTM 350 EXC-F Six Days", "KTM 390 Adventure R", "KTM 390 Duke"],
    assetId: "350-exc-f-studio",
    src: edSrc("350-exc-f-studio"),
    credit: "KTM AG · CC BY-SA 4.0 (Official 350 EXC-F Studio)",
    sourceUrl: "https://www.ktm.com/en-in/models/enduro.html",
  },
  {
    id: "powertrain",
    eyebrow: "03 · Powertrain Families",
    title: "DOHC Singles (199–399 cc) to LC8 V-Twins",
    summary:
      "High-revving single-cylinder LC4c & DOHC mills serve Indian everyday retail (200 Duke to 390 Adventure R), anchored at the summit by CBU 1,301 cc and 1,350 cc LC8 V-twins.",
    models: ["KTM 200 Duke", "KTM RC 200", "KTM 1290 Super Adventure S", "KTM 1390 Super Duke R"],
    assetId: "mattighofen-rnd",
    src: edSrc("mattighofen-rnd"),
    credit: "KTM AG · CC BY-SA 4.0 (Mattighofen Engineering Center)",
    sourceUrl: "https://www.ktm.com/en-in/models.html",
  },
  {
    id: "electronics",
    eyebrow: "04 · Rider Aid Calibration",
    title: "Bosch Cornering ABS, Supermoto Mode & Quickshifter+",
    summary:
      "Published rider aids on higher-tier models include lean-angle-sensitive ABS, rear-ABS deactivation (Supermoto / Off-Road modes), Traction Control, and clutchless Quickshifter+.",
    models: ["KTM RC 390", "KTM 390 Adventure R", "KTM 1290 Super Adventure S"],
    assetId: "1290-super-adventure-studio",
    src: edSrc("1290-super-adventure-studio"),
    credit: "KTM AG · CC BY-SA 4.0 (1290 Super Adventure R Studio)",
    sourceUrl: "https://www.ktm.com/en-in.html",
  },
] as const;

export const ENQUIRY_CHANNELS = {
  whatsappNotice: "Optional live WhatsApp / CRM handoff requires verified dealer credentials in .env.local.",
  cityOptions: [
    "Bengaluru (Karnataka)",
    "Delhi NCR",
    "Mumbai (Maharashtra)",
    "Pune (Maharashtra)",
    "Chennai (Tamil Nadu)",
    "Hyderabad (Telangana)",
    "Kochi (Kerala)",
    "Ahmedabad (Gujarat)",
  ],
} as const;
