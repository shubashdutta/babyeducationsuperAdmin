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
  // Agar hero section ya extra fields branch JSON ke andar bhejne hon toh yahan add kar sakta hai
  hero?: Record<string, unknown>;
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

export type ApiBranchesResponse = ApiBranchItem[] | { data?: ApiBranchItem[] };

function isApiBranchItem(value: unknown): value is ApiBranchItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    typeof item.branch_id === "string" &&
    typeof item.name === "string" &&
    typeof item.slug === "string" &&
    typeof item.description === "string" &&
    typeof item.address === "string" &&
    typeof item.phone === "string" &&
    typeof item.email === "string" &&
    typeof item.is_head_office === "boolean" &&
    (typeof item.thumbnail === "string" || item.thumbnail === null) &&
    Array.isArray(item.hero_images) &&
    item.hero_images.every((image) => typeof image === "string") &&
    typeof item.entity_status === "string" &&
    typeof item.created_at === "string" &&
    typeof item.updated_at === "string"
  );
}

function validateApiBranchItems(value: unknown): ApiBranchItem[] {
  if (!Array.isArray(value)) {
    throw new Error("The branches response must contain an array.");
  }

  const items: unknown[] = value;
  const branches = items.filter(isApiBranchItem);
  if (branches.length !== items.length) {
    throw new Error("The branches response contains invalid branch data.");
  }

  return branches;
}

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
  getAll: async (): Promise<ApiBranchesResponse> => {
    const response: unknown = await apiRequest.get(BRANCH_ENDPOINT);
    if (Array.isArray(response)) {
      return validateApiBranchItems(response);
    }

    if (typeof response === "object" && response !== null) {
      const nestedItems = (response as { data?: unknown }).data;
      if (Array.isArray(nestedItems)) {
        return { data: validateApiBranchItems(nestedItems) };
      }
    }

    throw new Error("The branches response must be an array or contain data.");
  },

  getById: async (branchId: string | number): Promise<ApiBranchItem> => {
    const response: unknown = await apiRequest.get(
      `${BRANCH_ENDPOINT}/${branchId}`,
    );
    if (!isApiBranchItem(response)) {
      throw new Error("The branch response contains invalid branch data.");
    }

    return response;
  },

  create: async (
    payload: CreateBranchInput | FormData,
  ): Promise<ApiBranchItem> => {
    const formData =
      payload instanceof FormData ? payload : buildBranchFormData(payload);
    const response: unknown = await apiRequest.post(BRANCH_ENDPOINT, formData);
    if (!isApiBranchItem(response)) {
      throw new Error(
        "The create branch response contains invalid branch data.",
      );
    }

    return response;
  },

  update: async (
    branchId: string | number,
    payload: CreateBranchInput | FormData,
  ): Promise<ApiBranchItem> => {
    const formData =
      payload instanceof FormData ? payload : buildBranchFormData(payload);

    const response: unknown = await apiRequest.put(
      `${BRANCH_ENDPOINT}/${branchId}`,
      formData,
    );
    if (!isApiBranchItem(response)) {
      throw new Error(
        "The update branch response contains invalid branch data.",
      );
    }

    return response;
  },

  remove: async (branchId: string | number) => {
    await apiRequest.delete(`${BRANCH_ENDPOINT}/${branchId}`);
  },
};
