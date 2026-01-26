import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { BranchProvider } from "@/context/BranchContext";
import { CartProvider } from "@/context/CartContext";

export const metadata: Metadata = {
  title: "Cravings Ghana - Amazing & Delicious Food",
  description: "Order authentic Ghanaian food online with easy payment options",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;700&family=Forum&display=swap" rel="stylesheet" />
      </head>
      <body id="top">
        <BranchProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </BranchProvider>
        
        {/* Ionicons */}
        <Script 
          type="module" 
          src="https://unpkg.com/ionicons@5.5.2/dist/ionicons/ionicons.esm.js"
        />
        <Script 
          noModule 
          src="https://unpkg.com/ionicons@5.5.2/dist/ionicons/ionicons.js"
        />
      </body>
    </html>
  );
}
