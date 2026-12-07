"use client";

import Image from "next/image";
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
  useUpdateBranch,
} from "@/hooks/branch.hook";
import type { ApiBranchItem } from "@/services/branch.service";
import type { BranchContentPayload, BranchStatus } from "./sampleBranchData";

interface BranchFormState {
  name: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  entity_status: BranchStatus;
  is_head_office: boolean;
}

interface BranchContentFormProps {
  branch: ApiBranchItem | null;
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

export default function BranchContentForm({ branch }: BranchContentFormProps) {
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
      if (branch) {
        await updateBranch({ branchId: branch.branch_id, payload: formData });
      } else {
        await createBranch(formData);
      }

      await refetch();

      if (!branch) {
        setValues(getFormValues(null));
        resetAllMedia();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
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
                setValues((current) => ({
                  ...current,
                  name,
                }));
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
                setValues((current) => ({
                  ...current,
                  address,
                }));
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
                setValues((current) => ({
                  ...current,
                  phone,
                }));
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
                setValues((current) => ({
                  ...current,
                  email,
                }));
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
