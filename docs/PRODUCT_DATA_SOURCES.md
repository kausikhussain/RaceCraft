# Product Data Sources & Pricing Verification

**Last Verification Date:** 2026-12-18  
**Currency Formatter:** `formatInr` using `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })` ([src/lib/formatInr.ts](src/lib/formatInr.ts)).  
**Canonical Catalogue File:** [src/data/bikes.ts](src/data/bikes.ts).

---

## 1. Photographed Showcase Models (`KTM_INDIA_CATALOG` — 8 Models)

Every model below has model-specific photography in `public/media/bikes/`. Ex-showroom prices are baseline Indian references verified against KTM India portals; unpublished competition/CBU attributes are explicitly rendered as `Not published (...)` rather than defaulted to `0`.

| ID / Slug | Model Name | Segment | India Market Classification | Engine / Peak Output | Reference Ex-Showroom (INR) | Price Basis Note | Primary Source |
|---|---|---|---|---|---:|---|---|
| `rc-390` | **KTM RC 390** | Supersport | Active India Retail | 373.27 cc DOHC · 43.5 PS · 37 Nm | **₹3,33,395** | Ex-Showroom Delhi baseline reference (Standard / GP tier) | KTM India / BikeWale |
| `ktm-390-duke` | **KTM 390 Duke** | Naked | Active India Retail | 349.32 cc DOHC · 41.5 PS · 33.5 Nm | **₹2,86,924** | Ex-Showroom India baseline (`349.32 cc` ref; LC4c 399 cc Duke R listed separately in spec directory) | KTM India / BikeWale |
| `ktm-390-adventure-r` | **KTM 390 Adventure R** | Adventure | Active India Retail | 398.63 cc LC4c · 46 PS · 39 Nm | **₹3,87,868** | Ex-Showroom India baseline reference | KTM India / BikeWale |
| `ktm-rc-200` | **KTM RC 200** | Supersport | Active India Retail | 199.5 cc DOHC · 25 PS · 19.2 Nm | **₹2,32,507** | Ex-Showroom India baseline reference (Standard / GP Edition) | KTM India / BikeWale |
| `ktm-200-duke` | **KTM 200 Duke** | Naked | Active India Retail | 199.5 cc DOHC · 25 PS · 19.3 Nm | **₹2,07,140** | Ex-Showroom India baseline reference | KTM India / BikeDekho |
| `350-exc-f` | **KTM 350 EXC-F Six Days** | Enduro | Competition / Track & Trail Import | 349.7 cc DOHC · Power/Torque *Not published (competition trim)* · ~107 kg dry | **₹12,95,800** | Ex-Showroom India baseline reference (Competition / CBU) | KTM India CBU / Wikimedia KTM AG VRTS |
| `1290-super-adventure-s` | **KTM 1290 Super Adventure S** | Adventure | Limited Import (CBU) | 1,301 cc LC8 V-Twin · 160 PS · 138 Nm · Weight/Seat *Not published (India CBU sheet)* | **₹22,73,900** | Ex-Showroom India CBU reference (Stock via flagship dealer confirmation) | KTM India CBU / BikeWale |
| `1390-super-duke-r` | **KTM 1390 Super Duke R** | Naked | Limited Import (CBU) | 1,350 cc LC8 V-Twin · 190 PS · 145 Nm · 210 kg kerb · Seat *Not published (India CBU ref)* | **₹22,95,800** | Ex-Showroom India CBU reference | KTM India CBU |

---

## 2. Spec-Only Active India Models (`ADDITIONAL_KTM_INDIA_SPECS` — 7 Models)

These active India models appear in the official KTM India retail specification lineup ([CatalogBrowser.tsx](src/components/CatalogBrowser.tsx)), **without** unique openly-licensed model-specific photos in the local media bundle. Rather than recycling another motorcycle's photo under the wrong model name, they are rendered transparently in a dedicated specification table linking directly to `ktm.com/en-in`.

| Model Name | Segment & Status | Engine & Output | Ex-Showroom Ref (INR) | Link |
|---|---|---|---:|---|
| **KTM 160 Duke** | Naked · Active India Retail (LCD / TFT) | 164.2 cc SOHC · 19 PS · 15.5 Nm | **₹1,83,581** | [ktm.com/en-in/models.html](https://www.ktm.com/en-in/models.html) |
| **KTM RC 160** | Supersport · Active India Retail | 164.2 cc SOHC · 18.73 PS · 15.5 Nm | **₹2,01,014** | [ktm.com/en-in/models.html](https://www.ktm.com/en-in/models.html) |
| **KTM 250 Duke** | Naked · Active India Retail | 249 cc SOHC · 31 PS · 25 Nm | **₹2,27,622** | [ktm.com/en-in/models.html](https://www.ktm.com/en-in/models.html) |
| **KTM 250 Adventure** | Adventure · Active India Retail | 248.76 cc DOHC · 31 PS · 25 Nm | **₹2,53,621** | [ktm.com/en-in/models.html](https://www.ktm.com/en-in/models.html) |
| **KTM 390 Enduro R** | Enduro · Active India Retail (860 mm India-Spec) | 398.63 cc LC4c · 46 PS · 39 Nm | **₹3,39,227** | [ktm.com/en-in/models/enduro.html](https://www.ktm.com/en-in/models/enduro.html) |
| **KTM 390 Duke R (LC4c 399 cc)** | Naked · Active India Retail | 398.63 cc LC4c · 46 PS · 39 Nm | **₹3,48,674** | [ktm.com/en-in/models/naked-bike/ktm-390-duke.html](https://www.ktm.com/en-in/models/naked-bike/ktm-390-duke.html) |
| **KTM 390 Adventure X / S** | Adventure · Active India Retail | 398.63 cc LC4c · 46 PS · 39 Nm | **₹3,51,195** | [ktmindia.com](https://www.ktmindia.com/) |

---

## 3. On-Road Pricing Boundary

- [PricingView.tsx](src/components/PricingView.tsx) shows verified Ex-Showroom baselines paired with qualitative state RTO & insurance notes across 8 Indian hubs (`Bengaluru`, `Delhi NCR`, `Mumbai`, `Pune`, `Chennai`, `Hyderabad`, `Kochi`, `Ahmedabad`).
- Registration taxes, HSRP charges, and third-party insurance quotes are intentionally labeled **"Calculated at dealer / ktm.com per state slab"** and **"Quoted by authorized dealer"** — zero synthetic on-road totals are fabricated.
