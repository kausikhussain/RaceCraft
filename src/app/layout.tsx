import type { Metadata } from "next";
import "@fontsource-variable/saira/standard.css";
import "@/styles/tokens.css";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "KTM Bikeville | Immersive 3D KTM India Motorcycle Showroom",
    template: "%s | KTM Bikeville India",
  },
  description:
    "Explore verified KTM India motorcycles—Naked Duke, RC Supersport, Adventure Travel, Enduro R, and CBU Flagships—with interactive 3D PBR configurator, exploded engineering view, and side-by-side comparison.",
  keywords: [
    "KTM India",
    "KTM Bikeville",
    "KTM 390 Duke",
    "KTM RC 390",
    "KTM 390 Adventure",
    "KTM 390 Enduro R",
    "KTM 1390 Super Duke R",
    "KTM 1290 Super Adventure S",
    "KTM 350 EXC-F",
  ],
  openGraph: {
    title: "KTM Bikeville | Immersive 3D KTM India Motorcycle Showroom",
    description:
      "Walk into the KTM Bikeville 3D showroom: configure finishes in real-time PBR WebGL, inspect 3D sub-assemblies, compare verified India specs, and check transparent city ex-showroom pricing.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
