import Home2 from "@/components/Home2";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "silverlobster Restaurant - Authentic Flavors Delivered to Your Door",
  description: "Order delicious meals online from silverlobster Restaurant. Browse our menu, add items to cart, and enjoy fast delivery. Authentic flavors, fresh ingredients, traditional recipes.",
  keywords: "restaurant, food delivery, online ordering, menu, silverlobster, food, meals, delivery",
  openGraph: {
    title: "silverlobster Restaurant - Authentic Flavors Delivered",
    description: "Order delicious meals online from silverlobster Restaurant. Browse our menu and enjoy fast delivery.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "silverlobster Restaurant - Authentic Flavors Delivered",
    description: "Order delicious meals online from silverlobster Restaurant.",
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
