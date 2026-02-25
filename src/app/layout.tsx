import type { Metadata } from "next";
import "./css/euclid-circular-a-font.css";
import "./css/style.css";
import SessionProvider from "@/components/Providers/SessionProvider";

export const metadata: Metadata = {
  title: "Silver Lobster | Ghana Food Delivered",
  description: "Order authentic Ghanaian food online",
  icons: { icon: "/images/Logo-Silver-Lobster-150x150.png" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;700&family=Forum&display=swap" rel="stylesheet" />
      </head>
      <body>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
