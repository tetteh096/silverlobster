import Home from "@/components/Home";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "smartsale Restaurant - Authentic Flavors Delivered to Your Door",
  description: "Order delicious meals online from smartsale Restaurant. Browse our menu, add items to cart, and enjoy fast delivery. Authentic flavors, fresh ingredients, traditional recipes.",
  keywords: "restaurant, food delivery, online ordering, menu, smartsale, food, meals, delivery",
  openGraph: {
    title: "smartsale Restaurant - Authentic Flavors Delivered",
    description: "Order delicious meals online from smartsale Restaurant. Browse our menu and enjoy fast delivery.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "smartsale Restaurant - Authentic Flavors Delivered",
    description: "Order delicious meals online from smartsale Restaurant.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  return (
    <>
      <Home />
    </>
  );
}
