export type BranchRole = "BRANCH_MANAGER" | "STAFF";
export type BranchStatus = "ACTIVE" | "INACTIVE";

export interface BranchContent {
  overview: string;
  programs: string[];
  announcement: string;
}

export interface Branch {
  branch_id: number;
  branch_code: string;
  name: string;
  slug: string;
  address: string;
  phone: string;
  email: string;
  status: BranchStatus;
  is_head_office?: boolean;
  content: BranchContent;
}

export interface BranchContentPayload {
  name: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  entity_status: BranchStatus;
  is_head_office: boolean;
}

export interface BranchUser {
  java_user_id: number;
  name: string;
  email: string;
  status: BranchStatus;
}

export interface BranchAssignment {
  assignment_id: number;
  java_user_id: number;
  branch_id: number;
  role: BranchRole;
  manager_user_id?: number | undefined;
  status: BranchStatus;
}

export type BranchFormValues = Omit<Branch, "branch_id">;

export interface BranchAssignmentValues {
  java_user_id: number;
  branch_id: number;
  role: BranchRole;
  manager_user_id?: number | undefined;
}

export const sampleBranches: Branch[] = [
  {
    branch_id: 101,
    branch_code: "BEC001",
    name: "Central Learning Centre",
    slug: "central-learning-centre",
    address: "12 Education Road, Kathmandu",
    phone: "+977 1 555 0101",
    email: "central@example.edu",
    status: "ACTIVE",
    content: {
      overview:
        "A welcoming learning centre focused on early childhood education.",
      programs: ["Early Learning", "Parent Workshops", "Creative Play"],
      announcement: "Enrollment is open for the new term.",
    },
  },
  {
    branch_id: 102,
    branch_code: "BR-0001",
    name: "Westside Education Hub",
    slug: "westside-education-hub",
    address: "48 Riverside Street, Lalitpur",
    phone: "+977 1 555 0184",
    email: "westside@example.edu",
    status: "ACTIVE",
    content: {
      overview:
        "A community branch with flexible programs for children and families.",
      programs: ["Learning Support", "Family Day", "Arts Club"],
      announcement: "Family Day takes place this Saturday.",
    },
  },
];

export const sampleBranchUsers: BranchUser[] = [
  {
    java_user_id: 202,
    name: "Aarav Sharma",
    email: "aarav@example.edu",
    status: "ACTIVE",
  },
  {
    java_user_id: 205,
    name: "Mira Thapa",
    email: "mira@example.edu",
    status: "ACTIVE",
  },
  {
    java_user_id: 209,
    name: "Nisha Karki",
    email: "nisha@example.edu",
    status: "ACTIVE",
  },
  {
    java_user_id: 214,
    name: "Suman Rai",
    email: "suman@example.edu",
    status: "ACTIVE",
  },
];

export const sampleBranchAssignments: BranchAssignment[] = [
  {
    assignment_id: 5001,
    java_user_id: 202,
    branch_id: 101,
    role: "BRANCH_MANAGER",
    status: "ACTIVE",
  },
  {
    assignment_id: 5002,
    java_user_id: 205,
    branch_id: 101,
    role: "STAFF",
    manager_user_id: 202,
    status: "ACTIVE",
  },
  {
    assignment_id: 5003,
    java_user_id: 209,
    branch_id: 102,
    role: "STAFF",
    status: "ACTIVE",
  },
];
