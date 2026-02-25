"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const navLinks = [
  { href: "/dashboard", label: "Transactions" },
  { href: "/dashboard/users", label: "Users" },
  { href: "/dashboard/account", label: "Account" },
];

export default function DashboardChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-100">
      <header
        className="sticky top-0 z-50 border-b shadow-sm"
        style={{
          background: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)",
          borderColor: "rgba(212,175,55,0.3)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-3">
                <Image
                  src="/images/Logo-Silver-Lobster-150x150.png"
                  alt="Silver Lobster"
                  width={40}
                  height={40}
                  className="rounded-lg"
                />
                <span
                  className="font-semibold text-xl tracking-tight"
                  style={{ color: "var(--gold-crayola)", fontFamily: "var(--fontFamily-forum)" }}
                >
                  Silver Lobster
                </span>
              </Link>
              <span className="text-white/60 font-medium hidden sm:inline">Orders Dashboard</span>
              <nav className="flex items-center gap-1">
                {navLinks.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      pathname === href
                        ? "bg-white/10 text-white"
                        : "text-white/70 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:opacity-90"
                style={{
                  color: "var(--gold-crayola)",
                  border: "1px solid var(--gold-crayola)",
                }}
              >
                View site
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/signin" })}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white/90 hover:text-white transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {children}
      </main>
    </div>
  );
}
