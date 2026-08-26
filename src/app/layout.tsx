import type { Metadata } from "next";
import "./css/euclid-circular-a-font.css";
import "./css/style.css";
import SessionProvider from "@/components/Providers/SessionProvider";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Silver Lobster | Affordable Food in KNUST",
  description:
    "Order affordable food in KNUST from Silver Lobster — authentic Ghanaian meals delivered fresh to your door.",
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
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;700&family=Forum&family=Montserrat:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: "12px",
              fontSize: "14px",
              fontWeight: 600,
            },
          }}
        />
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
