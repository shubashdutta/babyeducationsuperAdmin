"use client";

import { MotionConfig, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { getAdminNavTitle } from "../../lib/admin-nav-list";
import { adminPageTransitionVariants } from "./admin-motion";
import AdminMainContainer from "./AdminMainContainer";
import AdminSidebar from "./AdminSidebar";
import AdminTopHeader from "./AdminTopHeader";

export interface AdminLayoutProps {
  children: ReactNode;
  branches?: string[];
  selectedBranch?: string;
  contentClassName?: string;
}

export default function AdminLayout({
  children,
  branches,
  selectedBranch,
  contentClassName,
}: AdminLayoutProps) {
  const pathname = usePathname();
  const title = getAdminNavTitle(pathname);

  return (
    <MotionConfig reducedMotion="user">
      <div className="admin-theme flex min-h-screen flex-col bg-[var(--admin-page)] lg:flex-row">
        {/* Persistent section navigation */}
        <AdminSidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Page context, filters, and account controls */}
          <AdminTopHeader
            title={title}
            breadcrumb={title}
            branches={branches}
            selectedBranch={selectedBranch}
          />

          {/* Main page content */}
          <AdminMainContainer className={contentClassName}>
            <motion.div
              key={pathname}
              variants={adminPageTransitionVariants}
              initial="initial"
              animate="animate"
              className="min-w-0"
            >
              {children}
            </motion.div>
          </AdminMainContainer>
        </div>
      </div>
    </MotionConfig>
  );
}
