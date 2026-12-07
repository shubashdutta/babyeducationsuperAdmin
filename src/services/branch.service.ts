import { apiRequest } from "@/lib/axiosSetup";

export type BranchEntityStatus = "ACTIVE" | "INACTIVE" | string;

export interface BranchPayload {
  name: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  entity_status: BranchEntityStatus;
  is_head_office?: boolean;
  hero_images?: Record<string, unknown>;
}

export interface CreateBranchInput {
  branch: BranchPayload;
  thumbnail?: File | null;
  hero_images?: File[];
  images?: File[];
}

export interface ApiBranchItem {
  branch_id: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  is_head_office: boolean;
  thumbnail: string | null;
  hero_images: string[];
  entity_status: BranchEntityStatus;
  created_at: string;
  updated_at: string;
}

export type ApiBranchesResponse =
  | ApiBranchItem[]
  | { data?: ApiBranchItem[] | { branches?: ApiBranchItem[] } };

const BRANCH_ENDPOINT = "/branches";

export function buildBranchFormData({
  branch,
  thumbnail,
  hero_images = [],
  images = [],
}: CreateBranchInput): FormData {
  const formData = new FormData();

  const normalizedBranch: BranchPayload = {
    ...branch,
    name: branch.name.trim(),
    address: branch.address.trim(),
    phone: branch.phone.trim(),
    email: branch.email.trim(),
    description: branch.description.trim(),
    is_head_office: branch.is_head_office ?? false,
  };

  formData.append("branch", JSON.stringify(normalizedBranch));

  if (thumbnail) {
    formData.append("thumbnail", thumbnail);
  }

  hero_images.forEach((file) => {
    formData.append("hero_images", file);
  });
  images.forEach((file) => {
    formData.append("images", file);
  });

  return formData;
}

export const branchService = {
  getAll: () => apiRequest.get<ApiBranchesResponse>(BRANCH_ENDPOINT),

  getById: (branchId: string | number) =>
    apiRequest.get<ApiBranchItem>(`${BRANCH_ENDPOINT}/${branchId}`),

  create: (payload: CreateBranchInput | FormData) =>
    apiRequest.post<ApiBranchItem>(
      BRANCH_ENDPOINT,
      payload instanceof FormData ? payload : buildBranchFormData(payload),
    ),

  update: (branchId: string | number, payload: CreateBranchInput | FormData) =>
    apiRequest.put<ApiBranchItem>(
      `${BRANCH_ENDPOINT}/${branchId}`,
      payload instanceof FormData ? payload : buildBranchFormData(payload),
    ),

  remove: (branchId: string | number) =>
    apiRequest.delete(`${BRANCH_ENDPOINT}/${branchId}`),
};
