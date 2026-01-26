import React from "react";
import ShopWithSidebar from "@/components/ShopWithSidebar";

import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Browse Menu - silverlobster Restaurant | Order Online",
  description: "Browse our complete menu featuring grilled specialties, traditional dishes, beverages, and more. Order your favorite meals online with easy checkout and fast delivery.",
  keywords: "menu, restaurant menu, food menu, order food online, silverlobster menu, dishes, meals",
  openGraph: {
    title: "Browse Menu - silverlobster Restaurant",
    description: "Browse our complete menu and order your favorite meals online.",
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
