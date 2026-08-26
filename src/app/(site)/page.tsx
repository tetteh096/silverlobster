import Home2 from "@/components/Home2";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Affordable Food in KNUST | Silver Lobster Restaurant",
  description:
    "Affordable food in KNUST from Silver Lobster Restaurant. Order healthy, tasty home-style meals online — fresh ingredients, bold flavors, and fast delivery to your door.",
  keywords:
    "affordable food in KNUST, affordable food KNUST, KNUST restaurant, Silver Lobster, food delivery KNUST, cheap food KNUST, online ordering, menu",
  openGraph: {
    title: "Affordable Food in KNUST | Silver Lobster Restaurant",
    description:
      "Affordable food in KNUST — order healthy, tasty meals from Silver Lobster. Browse the menu and enjoy fast delivery.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Affordable Food in KNUST | Silver Lobster Restaurant",
    description:
      "Affordable food in KNUST from Silver Lobster. Fresh, tasty meals delivered fast.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  return (
    <>
      <Home2 />
    </>
  );
}
