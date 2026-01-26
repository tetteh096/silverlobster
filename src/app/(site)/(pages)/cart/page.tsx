import React from "react";
import Cart from "@/components/Cart";

import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Shopping Cart - Review Your Order | silverlobster Restaurant",
  description: "Review your order in the shopping cart. Update quantities, apply discount codes, and proceed to checkout. Your delicious meals are just a click away.",
  keywords: "shopping cart, cart, order review, restaurant cart, food cart",
  openGraph: {
    title: "Shopping Cart - Review Your Order",
    description: "Review your order and proceed to checkout for fast delivery.",
    type: "website",
  },
  robots: {
    index: false,
    follow: true,
  },
};

const CartPage = () => {
  return (
    <>
      <Cart />
    </>
  );
};

export default CartPage;
