export interface AdminNavLink {
  id: string;
  label: string;
  href: string;
  description?: string;
}

export interface AdminNavGroup {
  id: string;
  label: string;
  children: readonly AdminNavLink[];
}

export type AdminNavItem = AdminNavLink | AdminNavGroup;

export const AdminNavList: readonly AdminNavItem[] = [
  { id: "dashboard", label: "Dashboard", href: "/" },
  {
    id: "branches",
    label: "Branches",
    children: [
      { id: "branch-content", label: "Branches & Content", href: "/branches" },
      {
        id: "branch-assignments",
        label: "Branch Assignments",
        href: "/branch-assignments",
        description: "Manage managers and staff.",
      },
    ],
  },
  { id: "reception", label: "Reception", href: "/reception" },
  {
    id: "search-program",
    label: "Search & Program",
    href: "/search-program",
  },
  { id: "council", label: "Council", href: "/council" },
  { id: "universities", label: "Universities", href: "/universities" },
  {
    id: "student",
    label: "Student",
    children: [
      { id: "student-list", label: "Student List", href: "/students" },
      {
        id: "student-admissions",
        label: "Admissions",
        href: "/students/admissions",
      },
    ],
  },
  { id: "notification", label: "Notification", href: "/notifications" },
  {
    id: "access",
    label: "Access",
    children: [
      {
        id: "access-roles",
        label: "Roles & Permissions",
        href: "/access/roles",
      },
      { id: "access-logs", label: "Access Logs", href: "/access/logs" },
    ],
  },
  {
    id: "user",
    label: "User",
    children: [
      { id: "user-list", label: "User List", href: "/users" },
      { id: "user-roles", label: "User Roles", href: "/users/roles" },
    ],
  },
  {
    id: "hostel",
    label: "Hostel",
    children: [
      { id: "hostel-list", label: "Hostel List", href: "/hostel" },
      {
        id: "hostel-assignments",
        label: "Room Assignments",
        href: "/hostel/assignments",
      },
    ],
  },
  {
    id: "web-mgmt",
    label: "Web_Mgmt",
    children: [
      {
        id: "web-pages",
        label: "Pages",
        href: "/web-management/pages",
      },
      {
        id: "web-content",
        label: "Content",
        href: "/web-management/content",
      },
    ],
  },
];

export function isAdminNavItemActive(href: string, pathname: string): boolean {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function getAdminNavTitle(pathname: string): string {
  for (const item of AdminNavList) {
    if ("children" in item) {
      const activeChild = item.children.find((child) =>
        isAdminNavItemActive(child.href, pathname),
      );
      if (activeChild) return activeChild.label;
    } else if (isAdminNavItemActive(item.href, pathname)) {
      return item.label;
    }
  }

  const lastSegment = pathname.split("/").filter(Boolean).pop();
  return lastSegment
    ? lastSegment
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    : "Dashboard";
}
