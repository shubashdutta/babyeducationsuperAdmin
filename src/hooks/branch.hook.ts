"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  branchService,
  type CreateBranchInput,
} from "@/services/branch.service";
import { successMessage } from "@/components/common/ToastifyMessage";

export const branchKeys = {
  all: ["branches"] as const,
  lists: () => [...branchKeys.all, "list"] as const,
  details: () => [...branchKeys.all, "detail"] as const,
  detail: (branchId: string | number) =>
    [...branchKeys.details(), branchId] as const,
};

export function useBranches() {
  return useQuery({
    queryKey: branchKeys.lists(),
    queryFn: () => branchService.getAll(),
  });
}

export function useBranchDetail(branchId?: string | number | null) {
  return useQuery({
    queryKey: branchKeys.detail(branchId ?? ""),
    queryFn: () => branchService.getById(branchId!),
    enabled: Boolean(branchId),
  });
}

export function useCreateBranch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBranchInput | FormData) =>
      branchService.create(payload),
    onSuccess: async () => {
      successMessage({ message: "Branch created successfully" });
      await queryClient.invalidateQueries({
        queryKey: branchKeys.all,
        refetchType: "all",
      });
      await queryClient.refetchQueries({
        queryKey: branchKeys.lists(),
        type: "all",
      });
    },
  });
}

export function useUpdateBranch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      branchId,
      payload,
    }: {
      branchId: string | number;
      payload: CreateBranchInput | FormData;
    }) => branchService.update(branchId, payload),
    onSuccess: async (_, variables) => {
      successMessage({ message: "Branch updated successfully" });
      await queryClient.invalidateQueries({
        queryKey: branchKeys.all,
        refetchType: "all",
      });
      await queryClient.refetchQueries({
        queryKey: branchKeys.lists(),
        type: "all",
      });
      await queryClient.refetchQueries({
        queryKey: branchKeys.detail(variables.branchId),
        type: "all",
      });
    },
  });
}

export function useDeleteBranch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (branchId: string | number) => branchService.remove(branchId),
    onSuccess: async () => {
      successMessage({ message: "Branch deleted successfully" });
      await queryClient.invalidateQueries({
        queryKey: branchKeys.all,
        refetchType: "all",
      });
      await queryClient.refetchQueries({
        queryKey: branchKeys.lists(),
        type: "all",
      });
    },
  });
}
