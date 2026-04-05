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
    <div className="min-h-screen bg-[#F0F2F8]">
      <header className="sticky top-0 z-50 bg-[#16a34a] border-b border-white/10 shadow-[0_4px_20px_rgba(22,163,74,0.3)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-3 flex-shrink-0">
                <Image
                  src="/images/Logo-Silver-Lobster-150x150.png"
                  alt="Silver Lobster"
                  width={36}
                  height={36}
                  className="rounded-xl"
                />
                <span className="font-black text-white text-base uppercase tracking-widest hidden sm:inline" style={{ fontFamily: "var(--fontFamily-forum)" }}>
                  Silver Lobster
                </span>
              </Link>
              <div className="hidden sm:block w-px h-5 bg-white/20" />
              <span className="text-white/40 font-black text-[10px] uppercase tracking-widest hidden sm:inline">Admin</span>
              <nav className="flex items-center gap-1">
                {navLinks.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                      pathname === href
                        ? "bg-[#D4AF37] text-white shadow-lg shadow-[#D4AF37]/30"
                        : "text-white/60 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest text-white/70 border border-white/20 hover:border-white/50 hover:text-white transition-all"
              >
                View site
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/signin" })}
                className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-white/10 text-white hover:bg-white/20 transition-all"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-8 py-10 w-full">
        {children}
      </main>
    </div>
  );
}
