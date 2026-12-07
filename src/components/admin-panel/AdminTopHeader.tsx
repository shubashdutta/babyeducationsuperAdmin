"use client";

import { useAdminTheme } from "./AdminThemeProvider";

export interface AdminTopHeaderProps {
  title?: string;
  breadcrumb?: string;
  branches?: string[];
  selectedBranch?: string;
}

export default function AdminTopHeader({
  title = "Overview",
  breadcrumb,
  branches = ["All branches"],
  selectedBranch,
}: AdminTopHeaderProps) {
  const { theme, toggleTheme } = useAdminTheme();
  const pageLabel = breadcrumb ?? title;
  const branchOptions = [
    "All branches",
    ...branches.filter((branch) => branch !== "All branches"),
  ];
  const branchValue =
    selectedBranch && branchOptions.includes(selectedBranch)
      ? selectedBranch
      : "All branches";

  return (
    <header
      className="border-b"
      style={{
        background:
          "linear-gradient(100deg, var(--admin-surface) 0%, color-mix(in srgb, #0A5EB7 5%, var(--admin-surface)) 52%, color-mix(in srgb, #0A5EB7 12%, var(--admin-surface)) 100%)",
        borderColor:
          "color-mix(in srgb, #0A5EB7 24%, var(--admin-border))",
      }}
    >
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-1.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="shrink-0 text-slate-500">Admin</span>
          <span aria-hidden="true" className="text-slate-400">
            /
          </span>
          <h1 className="truncate font-semibold text-slate-900">
            {pageLabel}
          </h1>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
          <label className="relative min-w-0 flex-1 sm:w-44 sm:flex-none">
            <span className="sr-only">Search admin portal</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input
              type="search"
              placeholder="Search"
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#0A5EB7] focus:ring-2 focus:ring-[#0A5EB7]/15"
            />
          </label>

          <label className="min-w-36 flex-1 sm:w-44 sm:flex-none">
            <span className="sr-only">Filter by branch</span>
            <select
              defaultValue={branchValue}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#0A5EB7] focus:ring-2 focus:ring-[#0A5EB7]/15"
            >
              {branchOptions.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={theme === "dark"}
            className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            {theme === "light" ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                className="size-4"
              >
                <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                className="size-4"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
              </svg>
            )}
            <span>{theme === "light" ? "Dark mode" : "Light mode"}</span>
          </button>

          {/* Critical alerts and admin profile */}
          <button
            type="button"
            aria-label="Notifications, 2 unread"
            className="relative flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
            </svg>
            <span className="absolute right-2 top-2 size-2 rounded-full border-2 border-white bg-[#E62214]" />
          </button>

          <div className="flex shrink-0 items-center gap-2 border-l border-slate-200 pl-2.5 sm:pl-3">
            <span className="flex size-8 items-center justify-center rounded-full bg-[#0A5EB7]/10 text-xs font-semibold text-[#0A5EB7]">
              SA
            </span>
            <span className="hidden text-sm font-medium text-slate-800 sm:block">
              Super Admin
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
