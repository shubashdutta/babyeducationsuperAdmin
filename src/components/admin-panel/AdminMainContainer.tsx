import type { ReactNode } from "react";

interface AdminMainContainerProps {
  children: ReactNode;
  className?: string;
}

export default function AdminMainContainer({
  children,
  className = "",
}: AdminMainContainerProps) {
  return (
    <main
      id="main-content"
      className="min-h-0 flex-1 bg-[var(--admin-page)] px-4 py-4 sm:px-5 sm:py-6 lg:px-6"
    >
      <div
        className={`mx-auto w-full max-w-6xl rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:p-6 ${className}`}
      >
        {children}
      </div>
    </main>
  );
}
