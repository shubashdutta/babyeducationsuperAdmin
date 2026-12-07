"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AdminNavList, isAdminNavItemActive } from "../../lib/admin-nav-list";

export default function AdminSidebar() {
  const pathname = usePathname();
  const activeGroupId =
    AdminNavList.find(
      (item) =>
        "children" in item &&
        item.children.some((child) =>
          isAdminNavItemActive(child.href, pathname),
        ),
    )?.id ?? null;
  const [groupOverride, setGroupOverride] = useState<{
    pathname: string;
    groupId: string | null;
  } | null>(null);
  const expandedGroup =
    groupOverride?.pathname === pathname
      ? groupOverride.groupId
      : activeGroupId;

  return (
    <aside
      className="flex w-full shrink-0 flex-col border-b border-slate-200 text-slate-900 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:border-r lg:border-b-0"
      style={{
        background:
          "linear-gradient(180deg, var(--admin-surface) 0%, color-mix(in srgb, #0A5EB7 3%, var(--admin-surface)) 40%, color-mix(in srgb, #0A5EB7 8%, var(--admin-surface)) 100%)",
      }}
    >
      {/* Brand and product identity */}
      <Link
        href="/"
        className="flex min-w-0 items-center gap-3 px-5 py-4 lg:px-5"
        aria-label="Baby Education Super Admin home"
      >
        <span className="flex h-12 w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
          <Image
            src="/Logo.webp"
            alt="Baby Education logo"
            width={160}
            height={80}
            unoptimized
            className="h-full w-full object-contain"
          />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-slate-900">
            Baby Education
          </span>
          <span className="mt-0.5 block text-xs text-slate-500">
            Super Admin
          </span>
        </span>
      </Link>

      {/* Primary navigation */}
      <nav
        aria-label="Main navigation"
        className="no-scrollbar max-h-[50vh] space-y-1 overflow-y-auto px-3 pb-3 lg:max-h-none lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:px-4 lg:py-4"
      >
        {AdminNavList.map((item) => {
          const isGroup = "children" in item;
          const isActive = isGroup
            ? item.children.some((child) =>
                isAdminNavItemActive(child.href, pathname),
              )
            : isAdminNavItemActive(item.href, pathname);
          const linkClass = `flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
            isActive
              ? "relative bg-[#0A5EB7]/10 font-semibold text-[#0A5EB7] ring-1 ring-inset ring-[#0A5EB7]/10 before:absolute before:left-2 before:top-1/2 before:size-1.5 before:-translate-y-1/2 before:rounded-full before:bg-[#E62214] pl-5"
              : "font-medium text-slate-600 hover:bg-white/70 hover:text-slate-900"
          }`;

          return (
            <div key={item.id}>
              {isGroup ? (
                <button
                  type="button"
                  aria-expanded={expandedGroup === item.id}
                  aria-controls={`admin-nav-${item.id}`}
                  onClick={() =>
                    setGroupOverride({
                      pathname,
                      groupId: expandedGroup === item.id ? null : item.id,
                    })
                  }
                  className={linkClass}
                >
                  <span>{item.label}</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className={`size-4 transition-transform ${
                      expandedGroup === item.id ? "rotate-180" : ""
                    }`}
                  >
                    <path d="m5 7.5 5 5 5-5" />
                  </svg>
                </button>
              ) : (
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={linkClass}
                >
                  <span>{item.label}</span>
                </Link>
              )}

              {isGroup && expandedGroup === item.id && (
                <div
                  id={`admin-nav-${item.id}`}
                  className="ml-3 mt-1 space-y-1 border-l border-slate-200 pl-2"
                >
                  {item.children.map((child) => {
                    const childIsActive = isAdminNavItemActive(
                      child.href,
                      pathname,
                    );

                    return (
                      <Link
                        key={child.id}
                        href={child.href}
                        aria-current={childIsActive ? "page" : undefined}
                        className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                          childIsActive
                            ? "relative bg-[#0A5EB7]/10 font-semibold text-[#0A5EB7] ring-1 ring-inset ring-[#0A5EB7]/10 before:absolute before:left-1.5 before:top-1/2 before:size-1 before:-translate-y-1/2 before:rounded-full before:bg-[#E62214] pl-4"
                            : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
                        }`}
                      >
                        <span className="block">{child.label}</span>
                        {child.description && (
                          <span className="mt-1 block text-xs font-normal leading-5 text-slate-500">
                            {child.description}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Service status */}
      <div className="mt-auto hidden shrink-0 px-5 pb-5 lg:block">
        <div className="flex items-center gap-2 rounded-xl border border-(--border-subtle) bg-(--bg-card) px-3 py-2.5">
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full bg-emerald-500"
          />
          <span className="text-xs font-medium text-(--text-secondary)">
            All systems operational
          </span>
        </div>
      </div>
    </aside>
  );
}
