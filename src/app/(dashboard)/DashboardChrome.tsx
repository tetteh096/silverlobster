"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import "./admin.css";

const icon = (d: string) => (
  <svg className="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
);

const navLinks = [
  {
    href: "/dashboard",
    label: "Transactions",
    icon: icon("M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"),
  },
  {
    href: "/dashboard/delivery",
    label: "Delivery status",
    icon: icon("M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"),
  },
  {
    href: "/dashboard/users",
    label: "Users",
    icon: icon("M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"),
  },
  {
    href: "/dashboard/account",
    label: "Account",
    icon: icon("M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"),
  },
];

const footerIcons = {
  site: icon("M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"),
  signOut: icon("M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"),
};

export default function DashboardChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItem = (active: boolean) =>
    `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
      active ? "bg-gray-100 text-gray-900" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
    }`;

  return (
    <div className="admin-root min-h-screen bg-gray-50 lg:flex">
      {/* Sidebar (desktop) */}
      <aside className="hidden w-60 flex-shrink-0 flex-col border-r border-gray-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen">
        <Link href="/dashboard" className="flex items-center gap-2.5 px-4 py-4">
          <Image
            src="/images/Logo-Silver-Lobster-150x150.png"
            alt="Silver Lobster"
            width={32}
            height={32}
            className="rounded-lg"
          />
          <div className="leading-tight">
            <p className="text-sm font-semibold text-gray-900">Silver Lobster</p>
            <p className="text-xs text-gray-500">Admin panel</p>
          </div>
        </Link>

        <div className="px-4 pb-1 pt-3 text-[11px] font-medium uppercase tracking-wide text-gray-400">Main menu</div>
        <nav className="flex flex-col gap-0.5 px-2">
          {navLinks.map(({ href, label, icon }) => (
            <Link key={href} href={href} className={navItem(pathname === href)}>
              <span className={pathname === href ? "text-[#16a34a]" : "text-gray-400"}>{icon}</span>
              {label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-0.5 border-t border-gray-100 p-2">
          <Link href="/" className={navItem(false)}>
            <span className="text-gray-400">{footerIcons.site}</span>
            View site
          </Link>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/signin" })}
            className={`${navItem(false)} w-full text-left`}
          >
            <span className="text-gray-400">{footerIcons.signOut}</span>
            Sign out
          </button>
        </div>
      </aside>

      {/* Top bar (mobile / tablet) */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Image src="/images/Logo-Silver-Lobster-150x150.png" alt="Silver Lobster" width={28} height={28} className="rounded-md" />
            <span className="text-sm font-semibold text-gray-900">Silver Lobster</span>
          </Link>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/signin" })}
            className="text-sm font-medium text-gray-500 hover:text-gray-900"
          >
            Sign out
          </button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2">
          {navLinks.map(({ href, label, icon }) => (
            <Link key={href} href={href} className={`${navItem(pathname === href)} whitespace-nowrap`}>
              {icon}
              {label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-8">
        <div className="mx-auto max-w-[1400px]">{children}</div>
      </main>
    </div>
  );
}
