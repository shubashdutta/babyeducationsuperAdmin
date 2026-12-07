"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import TextArea from "@/components/common/TextArea";
import { prepareBranchDescription } from "@/lib/description";
import {
  useBranches,
  useCreateBranch,
  useDeleteBranch,
  useUpdateBranch,
} from "@/hooks/branch.hook";
import type { ApiBranchItem } from "@/services/branch.service";
import {
  adminStaggerContainerVariants,
  adminStaggerItemVariants,
} from "../admin-motion";

type BranchRole = "BRANCH_MANAGER" | "STAFF";
type BranchStatus = "ACTIVE" | "INACTIVE";

interface BranchContent {
  overview: string;
  programs: string[];
  announcement: string;
}

interface Branch {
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

interface BranchContentPayload {
  name: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  entity_status: BranchStatus;
  is_head_office: boolean;
}

interface BranchUser {
  java_user_id: number;
  name: string;
  email: string;
  status: BranchStatus;
}

interface BranchAssignment {
  assignment_id: number;
  java_user_id: number;
  branch_id: number;
  role: BranchRole;
  manager_user_id?: number | undefined;
  status: BranchStatus;
}

interface BranchAssignmentValues {
  java_user_id: number;
  branch_id: number;
  role: BranchRole;
  manager_user_id?: number | undefined;
}

const sampleBranches: Branch[] = [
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

const sampleBranchUsers: BranchUser[] = [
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

const sampleBranchAssignments: BranchAssignment[] = [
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

interface BranchManagementProps {
  initialStep?: 1 | 2;
}

export default function BranchManagement({
  initialStep = 1,
}: BranchManagementProps) {
  const [activeStep, setActiveStep] = useState<1 | 2>(initialStep);
  const [branches] = useState<Branch[]>(() =>
    sampleBranches.map((branch) => ({
      ...branch,
      content: { ...branch.content, programs: [...branch.content.programs] },
    })),
  );
  const {
    data: branchResponse,
    isLoading: isBranchListLoading,
    error: branchListError,
  } = useBranches();
  const nestedBranches = Array.isArray(branchResponse)
    ? undefined
    : branchResponse?.data;
  const apiBranches: ApiBranchItem[] = Array.isArray(nestedBranches)
    ? nestedBranches
    : Array.isArray(branchResponse)
      ? branchResponse
      : [];
  const [assignments, setAssignments] = useState<BranchAssignment[]>(() =>
    sampleBranchAssignments.map((assignment) => ({ ...assignment })),
  );
  const [selectedBranchId, setSelectedBranchId] = useState(
    sampleBranches[0]?.branch_id ?? 0,
  );
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] =
    useState<BranchAssignment | null>(null);

  function saveAssignment(
    assignmentId: number | null,
    values: BranchAssignmentValues,
  ) {
    setAssignments((currentAssignments) => {
      const editedAssignment = currentAssignments.find(
        (assignment) => assignment.assignment_id === assignmentId,
      );
      const previousManager =
        values.role === "BRANCH_MANAGER"
          ? currentAssignments.find(
              (assignment) =>
                assignment.assignment_id !== assignmentId &&
                assignment.branch_id === values.branch_id &&
                assignment.role === "BRANCH_MANAGER" &&
                assignment.status === "ACTIVE",
            )
          : undefined;
      const editedManagerLeavesBranch =
        editedAssignment?.role === "BRANCH_MANAGER" &&
        editedAssignment.status === "ACTIVE" &&
        (values.role !== "BRANCH_MANAGER" ||
          editedAssignment.branch_id !== values.branch_id);
      const editedManagerChangesUser =
        editedAssignment?.role === "BRANCH_MANAGER" &&
        editedAssignment.status === "ACTIVE" &&
        values.role === "BRANCH_MANAGER" &&
        editedAssignment.branch_id === values.branch_id &&
        editedAssignment.java_user_id !== values.java_user_id;
      const nextAssignments = currentAssignments.map((assignment) => {
        if (assignment.assignment_id === assignmentId) {
          return {
            ...assignment,
            ...values,
            manager_user_id:
              values.role === "STAFF" ? values.manager_user_id : undefined,
            status: "ACTIVE",
          };
        }
        if (
          previousManager?.assignment_id === assignment.assignment_id
        ) {
          return { ...assignment, status: "INACTIVE" };
        }
        if (
          previousManager &&
          assignment.branch_id === values.branch_id &&
          assignment.role === "STAFF" &&
          assignment.manager_user_id === previousManager.java_user_id
        ) {
          return { ...assignment, manager_user_id: values.java_user_id };
        }
        if (
          editedManagerLeavesBranch &&
          assignment.branch_id === editedAssignment?.branch_id &&
          assignment.role === "STAFF" &&
          assignment.manager_user_id === editedAssignment?.java_user_id
        ) {
          return { ...assignment, manager_user_id: undefined };
        }
        if (
          editedManagerChangesUser &&
          assignment.branch_id === editedAssignment?.branch_id &&
          assignment.role === "STAFF" &&
          assignment.manager_user_id === editedAssignment?.java_user_id
        ) {
          return { ...assignment, manager_user_id: values.java_user_id };
        }
        return assignment;
      });

      if (assignmentId !== null) return nextAssignments;

      const newAssignmentId =
        Math.max(0, ...nextAssignments.map((item) => item.assignment_id)) + 1;
      return [
        ...nextAssignments,
        {
          ...values,
          manager_user_id:
            values.role === "STAFF" ? values.manager_user_id : undefined,
          assignment_id: newAssignmentId,
          status: "ACTIVE",
        },
      ];
    });
    setSelectedBranchId(values.branch_id);
    setIsAssignmentModalOpen(false);
  }

  function changeAssignmentRole(assignmentId: number, role: BranchRole) {
    setAssignments((currentAssignments) => {
      const target = currentAssignments.find(
        (assignment) => assignment.assignment_id === assignmentId,
      );
      if (!target) return currentAssignments;

      const previousManager =
        role === "BRANCH_MANAGER"
          ? currentAssignments.find(
              (assignment) =>
                assignment.assignment_id !== assignmentId &&
                assignment.branch_id === target.branch_id &&
                assignment.role === "BRANCH_MANAGER" &&
                assignment.status === "ACTIVE",
            )
          : undefined;
      const managerLeavesBranch =
        target.role === "BRANCH_MANAGER" &&
        role !== "BRANCH_MANAGER";
      return currentAssignments.map((assignment) => {
        if (assignment.assignment_id === assignmentId) {
          const manager = currentAssignments.find(
            (item) =>
              item.assignment_id !== assignmentId &&
              item.branch_id === target.branch_id &&
              item.role === "BRANCH_MANAGER" &&
              item.status === "ACTIVE",
          );
          return {
            ...assignment,
            role,
            manager_user_id:
              role === "STAFF" ? manager?.java_user_id : undefined,
          };
        }
        if (previousManager?.assignment_id === assignment.assignment_id) {
          return { ...assignment, status: "INACTIVE" };
        }
        if (
          previousManager &&
          assignment.branch_id === target.branch_id &&
          assignment.role === "STAFF" &&
          assignment.manager_user_id === previousManager.java_user_id
        ) {
          return { ...assignment, manager_user_id: target.java_user_id };
        }
        if (
          role === "STAFF" &&
          managerLeavesBranch &&
          assignment.branch_id === target.branch_id &&
          assignment.manager_user_id === target.java_user_id
        ) {
          return { ...assignment, manager_user_id: undefined };
        }
        return assignment;
      });
    });
  }

  function deactivateAssignment(assignmentId: number) {
    setAssignments((currentAssignments) => {
      const target = currentAssignments.find(
        (assignment) => assignment.assignment_id === assignmentId,
      );
      if (!target) return currentAssignments;

      return currentAssignments.map((assignment) => {
        if (assignment.assignment_id === assignmentId) {
          return { ...assignment, status: "INACTIVE" };
        }
        if (
          assignment.branch_id === target.branch_id &&
          assignment.manager_user_id === target.java_user_id
        ) {
          return { ...assignment, manager_user_id: undefined };
        }
        return assignment;
      });
    });
  }

  function openNewAssignment() {
    setEditingAssignment(null);
    setIsAssignmentModalOpen(true);
  }

  function openTransfer(assignment: BranchAssignment) {
    setEditingAssignment(assignment);
    setIsAssignmentModalOpen(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav
          aria-label="Branch setup steps"
          className="flex w-full max-w-xl gap-1 rounded-lg border border-slate-200 bg-white p-1"
        >
          <button
            type="button"
            onClick={() => setActiveStep(1)}
            aria-current={activeStep === 1 ? "step" : undefined}
            className={`flex-1 rounded-md px-3 py-2 text-left text-sm font-medium transition ${
              activeStep === 1
                ? "bg-[#0A5EB7]/10 text-[#0A5EB7]"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            1. Branch &amp; Content
          </button>
          <button
            type="button"
            onClick={() => setActiveStep(2)}
            aria-current={activeStep === 2 ? "step" : undefined}
            className={`flex-1 rounded-md px-3 py-2 text-left text-sm font-medium transition ${
              activeStep === 2
                ? "bg-[#0A5EB7]/10 text-[#0A5EB7]"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            2. Assign Users
          </button>
        </nav>
        <span className="text-xs text-slate-500">
          Branches from API · assignments use preview data
        </span>
      </div>

      {activeStep === 1 ? (
        <CreateBranchPanel
          branches={apiBranches}
          isLoading={isBranchListLoading}
          error={
            branchListError instanceof Error
              ? branchListError
              : branchListError
                ? new Error("Branches could not be loaded.")
                : null
          }
        />
      ) : (
        <div className="space-y-3">
          <p className="rounded-lg border border-[#E62214]/20 bg-[#E62214]/5 px-3 py-2 text-sm leading-5 text-[#E62214]">
            Assigning a new active BRANCH_MANAGER replaces and deactivates the
            previous active manager on that branch.
          </p>
          <BranchAssignmentsTable
            branches={branches}
            users={sampleBranchUsers}
            assignments={assignments}
            onAddAssignment={openNewAssignment}
            onTransferAssignment={openTransfer}
            onRoleChange={changeAssignmentRole}
            onDeactivate={deactivateAssignment}
          />
        </div>
      )}

      {isAssignmentModalOpen && (
        <BranchAssignModal
          key={editingAssignment?.assignment_id ?? "new-assignment"}
          branches={branches}
          users={sampleBranchUsers}
          assignments={assignments}
          selectedBranchId={selectedBranchId}
          assignment={editingAssignment ?? undefined}
          onClose={() => setIsAssignmentModalOpen(false)}
          onSave={saveAssignment}
        />
      )}
    </div>
  );
}

interface BranchFormState {
  name: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  entity_status: BranchStatus;
  is_head_office: boolean;
}

interface ThumbnailPreview {
  file: File;
  previewUrl: string;
}

const fieldClass =
  "mt-1 h-10 w-full rounded-lg border border-(--border-subtle) bg-(--bg-card) px-3 text-sm text-(--text-primary) outline-none transition placeholder:text-(--text-secondary) focus:border-(--brand-primary) focus:ring-2 focus:ring-(--brand-primary)/15";
const cardClass =
  "rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-4 sm:p-5";
const fileInputClass =
  "block w-full text-sm text-(--text-secondary) file:mr-3 file:rounded-md file:border-0 file:bg-(--brand-primary) file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white";

function getFormValues(branch: ApiBranchItem | null): BranchFormState {
  return {
    name: branch?.name ?? "",
    address: branch?.address ?? "",
    phone: branch?.phone ?? "",
    email: branch?.email ?? "",
    description: branch?.description ?? "",
    entity_status: branch?.entity_status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
    is_head_office: branch?.is_head_office ?? false,
  };
}

function logFormSubmission(
  branchPayload: BranchContentPayload,
  thumbnailFile: File | null,
  imageFiles: File[],
  formData: FormData,
) {
  const entries: Array<[string, string]> = [];
  formData.forEach((value, key) => {
    if (value instanceof File) {
      entries.push([
        key,
        `File(${value.name}, ${value.type || "unknown"}, ${value.size} bytes)`,
      ]);
    } else {
      entries.push([key, String(value)]);
    }
  });

  console.groupEnd();
}

function BranchContentForm({ branch }: { branch: ApiBranchItem | null }) {
  const [values, setValues] = useState<BranchFormState>(() =>
    getFormValues(branch),
  );
  const [thumbnail, setThumbnail] = useState<ThumbnailPreview | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const thumbnailPreviewRef = useRef<string | null>(null);
  const imagePreviewUrlsRef = useRef<Map<File, string>>(new Map());
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const imagesInputRef = useRef<HTMLInputElement>(null);

  const { mutateAsync: createBranch, isPending: isCreating } =
    useCreateBranch();
  const { mutateAsync: updateBranch, isPending: isUpdating } =
    useUpdateBranch();

  const { refetch } = useBranches();
  const isSubmitting = isCreating || isUpdating;

  const releaseThumbnailPreview = useCallback(() => {
    if (thumbnailPreviewRef.current) {
      URL.revokeObjectURL(thumbnailPreviewRef.current);
      thumbnailPreviewRef.current = null;
    }
  }, []);

  const releaseImagePreviews = useCallback(() => {
    const map = imagePreviewUrlsRef.current;
    if (!map) return;
    map.forEach((previewUrl) => {
      URL.revokeObjectURL(previewUrl);
    });
    map.clear();
  }, []);

  const resetAllMedia = useCallback(() => {
    setThumbnail(null);
    setImages([]);
    releaseThumbnailPreview();
    releaseImagePreviews();
    if (thumbnailInputRef.current) thumbnailInputRef.current.value = "";
    if (imagesInputRef.current) imagesInputRef.current.value = "";
  }, [releaseImagePreviews, releaseThumbnailPreview]);

  useEffect(() => {
    setValues(getFormValues(branch));
    resetAllMedia();
  }, [branch, resetAllMedia]);

  useEffect(
    () => () => {
      releaseThumbnailPreview();
      releaseImagePreviews();
    },
    [releaseImagePreviews, releaseThumbnailPreview],
  );

  function selectThumbnail(file: File | null) {
    releaseThumbnailPreview();
    if (!file) {
      setThumbnail(null);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    thumbnailPreviewRef.current = previewUrl;
    setThumbnail({ file, previewUrl });
  }

  function addImages(files: File[]) {
    const map = imagePreviewUrlsRef.current;
    if (!map) return;
    files.forEach((file) => {
      const previewUrl = URL.createObjectURL(file);
      map.set(file, previewUrl);
    });
    setImages((current) => [...current, ...files]);
  }

  function removeImage(file: File) {
    const map = imagePreviewUrlsRef.current;
    const previewUrl = map?.get(file);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    map?.delete(file);
    setImages((current) => current.filter((image) => image !== file));
  }

  function clearImages() {
    releaseImagePreviews();
    setImages([]);
    if (imagesInputRef.current) imagesInputRef.current.value = "";
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const branchPayload: BranchContentPayload = {
      name: values.name.trim(),
      address: values.address.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      description: prepareBranchDescription(values.description, 1000),
      entity_status: values.entity_status,
      is_head_office: values.is_head_office,
    };

    const formData = new FormData();
    formData.set("branch", JSON.stringify(branchPayload));
    if (thumbnail) formData.append("thumbnail", thumbnail.file);
    images.forEach((file) => formData.append("hero_images", file));

    logFormSubmission(branchPayload, thumbnail?.file ?? null, images, formData);

    try {
      const savedBranch = branch
        ? await updateBranch({ branchId: branch.branch_id, payload: formData })
        : await createBranch(formData);

      await refetch();

      setValues(getFormValues(branch ? savedBranch : null));
      resetAllMedia();
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        let parent = form.parentElement;
        while (parent) {
          parent.scrollTop = 0;
          parent = parent.parentElement;
        }
      });
    } catch (error) {
      console.error("[BranchContentForm] Submit error:", error);
    }
  }

  return (
    <form onSubmit={submitForm} className="flex flex-col gap-4">
      <div className="order-0">
        <h3 className="text-base font-semibold text-(--text-primary)">
          {branch ? "Edit details" : "New branch"}
        </h3>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Add branch details and media assets.
        </p>
      </div>

      <section
        className={`${cardClass} order-2`}
        aria-labelledby="branch-thumbnail-heading"
      >
        <div className="mb-4">
          <h4
            id="branch-thumbnail-heading"
            className="text-sm font-semibold text-(--text-primary)"
          >
            Thumbnail Image
          </h4>
          <p className="mt-1 text-xs text-(--text-secondary)">
            Choose one image for the branch thumbnail.
          </p>
        </div>

        <div className="max-w-xl rounded-lg border border-(--border-subtle) bg-(--bg-card) p-4">
          <label
            htmlFor="branch-thumbnail"
            className="text-sm font-medium text-(--text-primary)"
          >
            Choose image
          </label>
          <input
            ref={thumbnailInputRef}
            id="branch-thumbnail"
            type="file"
            accept="image/*"
            onChange={(event) => {
              selectThumbnail(event.currentTarget.files?.[0] ?? null);
              event.currentTarget.value = "";
            }}
            className={`${fileInputClass} mt-3`}
          />
          {thumbnail && (
            <div className="mt-4 flex min-w-0 items-center gap-3 rounded-lg border border-(--border-subtle) p-3">
              <Image
                src={thumbnail.previewUrl}
                alt="Selected branch thumbnail preview"
                width={112}
                height={80}
                unoptimized
                className="h-20 w-28 shrink-0 rounded-md object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm text-(--text-secondary)">
                  {thumbnail.file.name}
                </p>
                <button
                  type="button"
                  onClick={() => selectThumbnail(null)}
                  className="mt-1 text-sm font-medium text-(--brand-danger) hover:underline"
                >
                  Remove image
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section
        className={`${cardClass} order-3`}
        aria-labelledby="branch-images-heading"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h4
              id="branch-images-heading"
              className="text-sm font-semibold text-(--text-primary)"
            >
              Additional Images
            </h4>
            <p className="mt-1 text-xs text-(--text-secondary)">
              Add gallery images for this branch.
            </p>
          </div>
          {images.length > 0 && (
            <button
              type="button"
              onClick={clearImages}
              className="shrink-0 text-xs font-medium text-(--brand-danger) hover:underline"
            >
              Clear all
            </button>
          )}
        </div>
        <input
          ref={imagesInputRef}
          id="branch-additional-images"
          type="file"
          accept="image/*"
          multiple
          onChange={(event) => {
            addImages(Array.from(event.currentTarget.files ?? []));
            event.currentTarget.value = "";
          }}
          className={fileInputClass}
        />
        {images.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((file) => {
              const previewUrl = imagePreviewUrlsRef.current?.get(file);
              if (!previewUrl) return null;

              return (
                <div
                  key={previewUrl}
                  className="relative min-w-0 overflow-hidden rounded-lg border border-(--border-subtle) bg-(--bg-card)"
                >
                  <Image
                    src={previewUrl}
                    alt={`Selected gallery image: ${file.name}`}
                    width={320}
                    height={180}
                    unoptimized
                    className="h-28 w-full object-cover"
                  />
                  <p className="truncate px-2 py-1.5 text-xs text-(--text-secondary)">
                    {file.name}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeImage(file)}
                    aria-label={`Remove ${file.name}`}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-(--bg-card) text-lg leading-none text-(--text-primary) shadow-sm"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section
        className={`${cardClass} order-1`}
        aria-labelledby="branch-details-heading"
      >
        <h4
          id="branch-details-heading"
          className="mb-4 text-sm font-semibold text-(--text-primary)"
        >
          Branch Details
        </h4>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-(--text-primary)">
            Name
            <input
              type="text"
              required
              value={values.name}
              onChange={(event) => {
                const name = event.currentTarget.value;
                setValues((current) => ({ ...current, name }));
              }}
              placeholder="Central Learning Centre"
              className={fieldClass}
            />
          </label>

          <label className="text-sm font-medium text-(--text-primary)">
            Address
            <input
              type="text"
              required
              value={values.address}
              onChange={(event) => {
                const address = event.currentTarget.value;
                setValues((current) => ({ ...current, address }));
              }}
              placeholder="Street address, city"
              className={fieldClass}
            />
          </label>

          <label className="text-sm font-medium text-(--text-primary)">
            Phone
            <input
              type="text"
              value={values.phone}
              onChange={(event) => {
                const phone = event.currentTarget.value;
                setValues((current) => ({ ...current, phone }));
              }}
              placeholder="+977 1 555 0101"
              className={fieldClass}
            />
          </label>

          <label className="text-sm font-medium text-(--text-primary)">
            Email
            <input
              type="email"
              value={values.email}
              onChange={(event) => {
                const email = event.currentTarget.value;
                setValues((current) => ({ ...current, email }));
              }}
              placeholder="name@example.edu"
              className={fieldClass}
            />
          </label>

          <label className="text-sm font-medium text-(--text-primary)">
            Entity status
            <select
              value={values.entity_status}
              onChange={(event) => {
                const status = event.currentTarget.value;
                if (status === "ACTIVE" || status === "INACTIVE") {
                  setValues((current) => ({
                    ...current,
                    entity_status: status,
                  }));
                }
              }}
              className={fieldClass}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </label>
        </div>
      </section>

      <section
        className={`${cardClass} order-4`}
        aria-labelledby="branch-description-heading"
      >
        <h4
          id="branch-description-heading"
          className="mb-3 text-sm font-semibold text-(--text-primary)"
        >
          Description
        </h4>
        <TextArea
          name="description"
          label="Branch overview"
          value={values.description}
          placeholder="Add a short overview."
          height="160px"
          onChange={(content) =>
            setValues((current) => ({
              ...current,
              description: content,
            }))
          }
        />
      </section>

      <div className="order-5 flex justify-end border-t border-(--border-subtle) pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-(--brand-primary) px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-(--brand-primary)/30"
        >
          {isSubmitting
            ? branch
              ? "Saving..."
              : "Creating..."
            : branch
              ? "Save changes"
              : "Create"}
        </button>
      </div>
    </form>
  );
}

function CreateBranchPanel({
  branches,
  isLoading,
  error,
}: {
  branches: ApiBranchItem[];
  isLoading: boolean;
  error: Error | null;
}) {
  const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
  const editingBranch =
    branches.find((branch) => branch.branch_id === editingBranchId) ?? null;

  const {
    mutate: deleteBranch,
    isPending: isDeleting,
    variables: deletingId,
  } = useDeleteBranch();

  function handleDeleteClick(branchId: string) {
    if (isDeleting) return;
    deleteBranch(branchId, {
      onSuccess: () => {
        if (editingBranchId === branchId) {
          setEditingBranchId(null);
        }
      },
    });
  }

  return (
    <motion.div
      variants={adminStaggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="grid gap-4 xl:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.25fr)]"
    >
      <motion.section
        variants={adminStaggerItemVariants}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Existing branches
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Branch records loaded from the API.
          </p>
        </div>

        {isLoading && (
          <p role="status" className="py-6 text-center text-sm text-slate-500">
            Loading branches...
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-[#E62214]/20 bg-[#E62214]/5 p-3 text-sm text-[#E62214]"
          >
            {error.message || "Branches could not be loaded."}
          </p>
        )}

        {!isLoading && !error && branches.length === 0 && (
          <p className="py-6 text-center text-sm text-slate-500">
            No branches have been created yet.
          </p>
        )}

        {!isLoading && !error && branches.length > 0 && (
          <div className="space-y-2.5">
            {branches.map((branch, branchIndex) => {
              const isSelected = branch.branch_id === editingBranchId;
              const isActive = branch.entity_status === "ACTIVE";
              const isDeletingThis =
                isDeleting && deletingId === branch.branch_id;

              return (
                <motion.article
                  key={branch.branch_id}
                  variants={adminStaggerItemVariants}
                  transition={{
                    duration: 0.24,
                    ease: "easeOut",
                    delay: Math.min(branchIndex * 0.025, 0.18),
                  }}
                  whileHover={{
                    y: -2,
                    boxShadow: "0 8px 18px rgba(15, 23, 42, 0.08)",
                  }}
                  className={`rounded-lg border p-3 transition ${
                    isSelected
                      ? "border-[#0A5EB7]/40 bg-[#0A5EB7]/5"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {branch.thumbnail ? (
                      <Image
                        src={branch.thumbnail}
                        alt={branch.name}
                        width={64}
                        height={64}
                        unoptimized
                        className="h-16 w-16 shrink-0 rounded-md object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="h-16 w-16 shrink-0 rounded-md bg-slate-100"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-semibold text-slate-900">
                          {branch.name}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {branch.entity_status}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        {branch.address}
                      </p>

                      {branch.is_head_office && (
                        <span className="mt-2 inline-flex rounded-full bg-[#0A5EB7]/10 px-2 py-1 text-xs font-medium text-[#0A5EB7]">
                          Head office
                        </span>
                      )}
                    </div>
                  </div>

                  {branch.description && (
                    <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600">
                      {branch.description}
                    </p>
                  )}

                  <div className="mt-2 grid gap-1 text-xs text-slate-500 sm:grid-cols-2">
                    <p>
                      <span className="font-semibold text-slate-700">
                        Phone:
                      </span>{" "}
                      {branch.phone || "—"}
                    </p>
                    <p className="truncate">
                      <span className="font-semibold text-slate-700">
                        Email:
                      </span>{" "}
                      {branch.email || "—"}
                    </p>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>ID: {branch.branch_id}</span>
                    <span className="truncate">{branch.slug}</span>
                    <span>
                      {branch.hero_images.length} hero{" "}
                      {branch.hero_images.length === 1 ? "image" : "images"}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingBranchId(branch.branch_id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-3.5"
                      >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                      </svg>
                      Edit details
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteClick(branch.branch_id)}
                      disabled={isDeletingThis}
                      aria-label={`Delete ${branch.name}`}
                      title="Delete branch"
                      className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-[#E62214]/25 bg-[#E62214]/5 p-2 text-[#E62214] transition hover:bg-[#E62214]/15 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-4"
                      >
                        <path d="M3 6h18" />
                        <path d="M8 6V4h8v2" />
                        <path d="M19 6l-1 14H6L5 6" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
                      </svg>
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </motion.section>

      <motion.section
        variants={adminStaggerItemVariants}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={() => setEditingBranchId(null)}
            className="shrink-0 cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            New branch
          </button>
        </div>

        <BranchContentForm
          key={editingBranch?.branch_id ?? "new-branch"}
          branch={editingBranch}
        />
      </motion.section>
    </motion.div>
  );
}

const assignmentSelectClass =
  "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#0A5EB7] focus:ring-2 focus:ring-[#0A5EB7]/15";

function BranchAssignmentsTable({
  branches,
  users,
  assignments,
  onAddAssignment,
  onTransferAssignment,
  onRoleChange,
  onDeactivate,
}: {
  branches: Branch[];
  users: BranchUser[];
  assignments: BranchAssignment[];
  onAddAssignment: () => void;
  onTransferAssignment: (assignment: BranchAssignment) => void;
  onRoleChange: (assignmentId: number, role: BranchRole) => void;
  onDeactivate: (assignmentId: number) => void;
}) {
  const [branchFilter, setBranchFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredAssignments = assignments.filter((assignment) => {
    return (
      (branchFilter === "all" ||
        assignment.branch_id === Number(branchFilter)) &&
      (roleFilter === "all" || assignment.role === roleFilter) &&
      (statusFilter === "all" || assignment.status === statusFilter)
    );
  });

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Branch assignments
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage managers and staff access.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddAssignment}
          className="rounded-lg bg-[#0A5EB7] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#084f9c]"
        >
          Assign active user
        </button>
      </div>

      <div className="flex flex-wrap gap-3 border-b border-slate-100 p-4">
        <label className="text-xs font-medium text-slate-500">
          Branch
          <select
            value={branchFilter}
            onChange={(event) => setBranchFilter(event.currentTarget.value)}
            className={`${assignmentSelectClass} mt-1 block min-w-48`}
          >
            <option value="all">All branches</option>
            {branches.map((branch) => (
              <option key={branch.branch_id} value={branch.branch_id}>
                {branch.branch_code || branch.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-500">
          Role
          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.currentTarget.value)}
            className={`${assignmentSelectClass} mt-1 block min-w-40`}
          >
            <option value="all">All roles</option>
            <option value="BRANCH_MANAGER">BRANCH_MANAGER</option>
            <option value="STAFF">STAFF</option>
          </select>
        </label>
        <label className="text-xs font-medium text-slate-500">
          Status
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.currentTarget.value)}
            className={`${assignmentSelectClass} mt-1 block min-w-36`}
          >
            <option value="all">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-2.5 font-semibold">User</th>
              <th className="px-4 py-2.5 font-semibold">Branch</th>
              <th className="px-4 py-2.5 font-semibold">Role</th>
              <th className="px-4 py-2.5 font-semibold">Manager</th>
              <th className="px-4 py-2.5 font-semibold">Status</th>
              <th className="px-4 py-2.5 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredAssignments.map((assignment) => {
              const user = users.find(
                (item) => item.java_user_id === assignment.java_user_id,
              );
              const branch = branches.find(
                (item) => item.branch_id === assignment.branch_id,
              );
              const manager = assignment.manager_user_id
                ? users.find(
                    (item) =>
                      item.java_user_id === assignment.manager_user_id,
                  )
                : undefined;

              return (
                <tr key={assignment.assignment_id} className="align-top">
                  <td className="px-4 py-3">
                    <span className="block font-medium text-slate-900">
                      {user?.name ?? "Unknown user"}
                    </span>
                    {user?.email && (
                      <span className="mt-1 block text-xs text-slate-500">
                        {user.email}
                      </span>
                    )}
                    <span className="mt-1 block text-xs text-slate-500">
                      java_user_id: {assignment.java_user_id}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="block font-medium text-slate-800">
                      {branch?.name ?? "Unknown branch"}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {branch?.branch_code ??
                        `branch_id: ${assignment.branch_id}`}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        assignment.role === "BRANCH_MANAGER"
                          ? "bg-[#0A5EB7]/10 text-[#0A5EB7]"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {assignment.role}
                    </span>
                    <select
                      aria-label={`Change role for ${user?.name ?? "user"}`}
                      value={assignment.role}
                      disabled={assignment.status !== "ACTIVE"}
                      onChange={(event) => {
                        const nextRole = event.currentTarget.value;
                        if (
                          nextRole === "BRANCH_MANAGER" ||
                          nextRole === "STAFF"
                        ) {
                          onRoleChange(assignment.assignment_id, nextRole);
                        }
                      }}
                      className="mt-2 block h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-[#0A5EB7] outline-none focus:border-[#0A5EB7] disabled:bg-slate-50 disabled:text-slate-400"
                    >
                      <option value="BRANCH_MANAGER">BRANCH_MANAGER</option>
                      <option value="STAFF">STAFF</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {manager ? manager.name : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        assignment.status === "ACTIVE"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-[#E62214]/10 text-[#E62214]"
                      }`}
                    >
                      {assignment.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={assignment.status !== "ACTIVE"}
                        onClick={() => onTransferAssignment(assignment)}
                        className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Transfer
                      </button>
                      <button
                        type="button"
                        disabled={assignment.status !== "ACTIVE"}
                        onClick={() => onDeactivate(assignment.assignment_id)}
                        className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#E62214] transition hover:bg-[#E62214]/5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Deactivate
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredAssignments.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-12 text-center text-sm text-slate-500"
                >
                  No assignments match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:px-6">
        Changes are stored in local preview state only.
      </p>
    </section>
  );
}

const assignmentFieldClass =
  "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-[#0A5EB7] focus:ring-2 focus:ring-[#0A5EB7]/15";

function BranchAssignModal({
  branches,
  users,
  assignments,
  selectedBranchId,
  assignment,
  onClose,
  onSave,
}: {
  branches: Branch[];
  users: BranchUser[];
  assignments: BranchAssignment[];
  selectedBranchId: number;
  assignment?: BranchAssignment;
  onClose: () => void;
  onSave: (
    assignmentId: number | null,
    values: BranchAssignmentValues,
  ) => void;
}) {
  const activeUsers = users.filter((user) => user.status === "ACTIVE");
  const [branchId, setBranchId] = useState(
    assignment?.branch_id ?? selectedBranchId,
  );
  const [userId, setUserId] = useState(
    assignment?.java_user_id ?? activeUsers[0]?.java_user_id ?? 0,
  );
  const [role, setRole] = useState<BranchRole>(
    assignment?.role ?? "STAFF",
  );
  const [managerUserId, setManagerUserId] = useState(
    assignment?.manager_user_id?.toString() ?? "",
  );
  const [error, setError] = useState("");

  const branchManagers = assignments.filter(
    (item) =>
      item.branch_id === branchId &&
      item.role === "BRANCH_MANAGER" &&
      item.status === "ACTIVE" &&
      item.assignment_id !== assignment?.assignment_id,
  );

  function submitAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!userId || !branchId) {
      setError("Choose an active user and a branch.");
      return;
    }

    const duplicate = assignments.some(
      (item) =>
        item.assignment_id !== assignment?.assignment_id &&
        item.java_user_id === userId &&
        item.branch_id === branchId &&
        item.status === "ACTIVE",
    );
    if (duplicate) {
      setError("This user already has an active assignment on this branch.");
      return;
    }

    const values: BranchAssignmentValues = {
      java_user_id: userId,
      branch_id: branchId,
      role,
    };

    if (role === "STAFF" && managerUserId) {
      values.manager_user_id = Number(managerUserId);
    }

    onSave(assignment?.assignment_id ?? null, values);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="branch-assignment-title"
        className="w-full max-w-xl rounded-2xl bg-white p-4 shadow-xl sm:p-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#0A5EB7]">
              {assignment ? "Transfer assignment" : "New assignment"}
            </p>
            <h2
              id="branch-assignment-title"
              className="mt-1 text-xl font-semibold text-slate-900"
            >
              Assign an active user
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assignment dialog"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <form onSubmit={submitAssignment} className="mt-4 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Active user
            <select
              value={userId}
              onChange={(event) => {
                setUserId(Number(event.currentTarget.value));
                setError("");
              }}
              className={assignmentFieldClass}
            >
              {activeUsers.map((user) => (
                <option key={user.java_user_id} value={user.java_user_id}>
                  {user.name} · java_user_id {user.java_user_id}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Branch
            <select
              value={branchId}
              onChange={(event) => {
                setBranchId(Number(event.currentTarget.value));
                setManagerUserId("");
                setError("");
              }}
              className={assignmentFieldClass}
            >
              {branches.map((branch) => (
                <option key={branch.branch_id} value={branch.branch_id}>
                  {branch.branch_code
                    ? `${branch.name} · ${branch.branch_code}`
                    : branch.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Branch role
            <select
              value={role}
              onChange={(event) => {
                const nextRole = event.currentTarget.value;
                if (nextRole === "BRANCH_MANAGER" || nextRole === "STAFF") {
                  setRole(nextRole);
                  setError("");
                }
              }}
              className={assignmentFieldClass}
            >
              <option value="BRANCH_MANAGER">BRANCH_MANAGER</option>
              <option value="STAFF">STAFF</option>
            </select>
          </label>

          {role === "STAFF" && (
            <label className="block text-sm font-medium text-slate-700">
              Manager (optional)
              <select
                value={managerUserId}
                onChange={(event) => {
                  setManagerUserId(event.currentTarget.value);
                  setError("");
                }}
                className={assignmentFieldClass}
              >
                <option value="">No manager selected</option>
                {branchManagers.map((manager) => {
                  const user = activeUsers.find(
                    (item) => item.java_user_id === manager.java_user_id,
                  );
                  if (!user) return null;

                  return (
                    <option key={user.java_user_id} value={user.java_user_id}>
                      {user.name} · {user.java_user_id}
                    </option>
                  );
                })}
              </select>
            </label>
          )}

          {role === "BRANCH_MANAGER" && (
            <p className="rounded-lg border border-[#E62214]/20 bg-[#E62214]/5 p-3 text-sm leading-5 text-[#E62214]">
              Assigning a new active BRANCH_MANAGER replaces and deactivates
              the previous active manager on this branch.
            </p>
          )}

          {error && (
            <p role="alert" className="text-sm font-medium text-[#E62214]">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0A5EB7] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#084f9c]"
            >
              {assignment ? "Save transfer" : "Assign user"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
