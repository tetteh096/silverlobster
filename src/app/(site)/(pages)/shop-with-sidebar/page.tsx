import React from "react";
import ShopWithSidebar from "@/components/ShopWithSidebar";

import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Menu | Affordable Food in KNUST - Silver Lobster",
  description:
    "Browse affordable food in KNUST at Silver Lobster. Full menu of grilled specialties, traditional dishes, beverages, and more — order online with fast delivery.",
  keywords:
    "affordable food in KNUST, KNUST menu, Silver Lobster menu, cheap food KNUST, order food online, restaurant menu",
  openGraph: {
    title: "Menu | Affordable Food in KNUST - Silver Lobster",
    description:
      "Affordable food in KNUST — browse Silver Lobster’s full menu and order online.",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const ShopWithSidebarPage = () => {
  return (
    <main>
      <ShopWithSidebar />
    </main>
  );
};

export default ShopWithSidebarPage;
