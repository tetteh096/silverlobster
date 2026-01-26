import React from "react";
import ShopDetails from "@/components/ShopDetails";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Product Details - silverlobster Restaurant",
  description: "View detailed information about our menu items. See ingredients, pricing, and add to cart. Order your favorite dishes online.",
  keywords: "product details, menu item, food details, restaurant product",
  robots: {
    index: true,
    follow: true,
  },
};

const ShopDetailsPage = () => {
  return (
    <main>
      <ShopDetails />
    </main>
  );
};

export default ShopDetailsPage;
