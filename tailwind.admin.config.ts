import type { Config } from "tailwindcss";

/**
 * Tailwind config for the ADMIN DASHBOARD ONLY (loaded via @config in
 * src/app/(dashboard)/admin.css).
 *
 * The main tailwind.config.ts replaces Tailwind's colour palette, so standard
 * classes like text-gray-500 / bg-red-50 produce no CSS. This config keeps the
 * full default palette for the dashboard without changing the customer site.
 */
const config: Config = {
  content: [
    "./src/app/**/dashboard/**/*.{ts,tsx}",
    "./src/app/**/DashboardChrome.tsx",
  ],
  // Base/reset styles already come from the main stylesheet.
  corePlugins: { preflight: false },
  theme: { extend: {} },
  plugins: [],
};

export default config;
