import React from "react";
import Checkout from "@/components/Checkout";

import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Checkout - Complete Your Order | silverlobster Restaurant",
  description: "Complete your order at silverlobster Restaurant. Enter your delivery details and payment information to place your order. Fast and secure checkout process.",
  keywords: "checkout, order food, place order, delivery, payment, restaurant checkout",
  openGraph: {
    title: "Checkout - Complete Your Order",
    description: "Complete your order and enjoy delicious meals delivered to your door.",
    type: "website",
  },
  robots: {
    index: false,
    follow: true,
  },
};

const CheckoutPage = () => {
  return (
    <main>
      <Checkout />
    </main>
  );
};

export default CheckoutPage;
