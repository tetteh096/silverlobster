import React from "react";
import { Wishlist } from "@/components/Wishlist";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wishlist - Your Favorite Items | silverlobster Restaurant",
  description: "View and manage your favorite menu items. Save items to your wishlist for easy ordering later.",
  keywords: "wishlist, favorites, saved items, restaurant wishlist",
  robots: {
    index: false,
    follow: true,
  },
};

const WishlistPage = () => {
  return (
    <main>
      <Wishlist />
    </main>
  );
};

export default WishlistPage;
