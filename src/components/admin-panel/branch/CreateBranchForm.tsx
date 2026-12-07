"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  useBranches,
  useCreateBranch,
  useUpdateBranch,
} from "@/hooks/branch.hook";

export type BranchEntityStatus = "ACTIVE" | "INACTIVE";

export interface CreateBranchPayload {
  name: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  entity_status: BranchEntityStatus;
  is_head_office: false;
}

export type CreateBranchSubmission = CreateBranchPayload | FormData;

interface CreateBranchFormProps {
  branchId?: string | number | null;
  onContinue?: () => void;
}

const fieldClass =
  "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#0A5EB7] focus:ring-2 focus:ring-[#0A5EB7]/15";
const textAreaClass =
  "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-[#0A5EB7] focus:ring-2 focus:ring-[#0A5EB7]/15";

export default function CreateBranchForm({
  branchId,
  onContinue,
}: CreateBranchFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const heroInputRef = useRef<HTMLInputElement>(null);

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [heroImages, setHeroImages] = useState<File[]>([]);
  const [heroPreviews, setHeroPreviews] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCreated, setIsCreated] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const { mutateAsync: createBranch } = useCreateBranch();
  const { mutateAsync: updateBranch } = useUpdateBranch();
  const { refetch } = useBranches();

  useEffect(
    () => () => {
      if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    },
    [thumbnailPreview],
  );

  useEffect(
    () => () => {
      heroPreviews.forEach((url) => URL.revokeObjectURL(url));
    },
    [heroPreviews],
  );

  function selectThumbnail(file: File | null) {
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    setThumbnail(file);
    setThumbnailPreview(file ? URL.createObjectURL(file) : null);
    setError("");
    setIsCreated(false);
  }

  function selectHeroImages(files: File[]) {
    heroPreviews.forEach((url) => URL.revokeObjectURL(url));
    setHeroImages(files);
    setHeroPreviews(files.map((file) => URL.createObjectURL(file)));
    setError("");
    setIsCreated(false);
  }

  function resetFormAndScrollTop() {
    formRef.current?.reset();
    if (thumbnailInputRef.current) thumbnailInputRef.current.value = "";
    if (heroInputRef.current) heroInputRef.current.value = "";
    selectThumbnail(null);
    selectHeroImages([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    if (!form.checkValidity()) {
      setError("Complete the required fields and enter a valid email address.");
      form.reportValidity();
      return;
    }

    const values = new FormData(form);
    const payload: CreateBranchPayload = {
      name: String(values.get("name") ?? "").trim(),
      address: String(values.get("address") ?? "").trim(),
      phone: String(values.get("phone") ?? "").trim(),
      email: String(values.get("email") ?? "").trim(),
      description: String(values.get("description") ?? "").trim(),
      entity_status:
        values.get("entity_status") === "INACTIVE" ? "INACTIVE" : "ACTIVE",
      is_head_office: false,
    };

    setError("");
    setIsSubmitting(true);
    setIsCreated(false);
    setSuccessMessage("");

    try {
      const formData = new FormData();
      formData.set("branch", JSON.stringify(payload));

      if (thumbnail) {
        formData.append("thumbnail", thumbnail);
      }

      for (const file of heroImages) {
        formData.append("hero_images", file);
      }

      if (branchId !== undefined && branchId !== null) {
        await updateBranch({ branchId, payload: formData });
      } else {
        await createBranch(formData);
      }

      await refetch({ throwOnError: true });
      setIsCreated(true);
      setSuccessMessage(
        branchId !== undefined && branchId !== null
          ? "Branch updated successfully."
          : "Branch created successfully.",
      );
      resetFormAndScrollTop();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : `The branch could not be ${
              branchId !== undefined && branchId !== null
                ? "updated"
                : "created"
            }. Please try again.`,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={submitForm}
      onChange={() => {
        setError("");
        setIsCreated(false);
      }}
      noValidate
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Create branch</h2>
        <p className="mt-1 text-sm text-slate-500">
          Enter the branch details, thumbnail, and hero section hero images.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-[#E62214]/25 bg-[#E62214]/5 px-3 py-2 text-sm text-[#E62214]"
        >
          {error}
        </p>
      )}
      {isCreated && (
        <p
          role="status"
          className="rounded-lg border border-[#0A5EB7]/20 bg-[#0A5EB7]/5 px-3 py-2 text-sm text-[#0A5EB7]"
        >
          {successMessage}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Branch name
          <input
            name="name"
            type="text"
            required
            className={fieldClass}
            placeholder="Central Learning Centre"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Address
          <input
            name="address"
            type="text"
            className={fieldClass}
            placeholder="Street address, city"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Phone
          <input
            name="phone"
            type="text"
            className={fieldClass}
            placeholder="+977 1 555 0101"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Email
          <input
            name="email"
            type="email"
            className={fieldClass}
            placeholder="branch@example.edu"
          />
        </label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Entity status
          <select
            name="entity_status"
            required
            defaultValue="ACTIVE"
            className={fieldClass}
          >
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Description
          <textarea
            name="description"
            rows={5}
            className={textAreaClass}
            placeholder="Describe this branch and its programs."
          />
        </label>

        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Thumbnail image
          <input
            ref={thumbnailInputRef}
            name="thumbnail"
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0] ?? null;
              if (file && !file.type.startsWith("image/")) {
                event.currentTarget.value = "";
                selectThumbnail(null);
                setError("Choose a valid image file for thumbnail.");
                return;
              }
              selectThumbnail(file);
            }}
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#0A5EB7] file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:bg-[#084f9c]"
          />
          {thumbnailPreview && (
            <Image
              src={thumbnailPreview}
              alt="Selected branch thumbnail preview"
              width={800}
              height={320}
              unoptimized
              className="mt-3 h-40 w-full rounded-lg border border-slate-200 object-cover"
            />
          )}
        </label>

        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Hero section hero image
          <input
            ref={heroInputRef}
            name="hero_images"
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => {
              const files = Array.from(event.currentTarget.files ?? []);
              if (files.some((file) => !file.type.startsWith("image/"))) {
                event.currentTarget.value = "";
                selectHeroImages([]);
                setError(
                  "Choose valid image files for hero section hero image.",
                );
                return;
              }
              selectHeroImages(files);
            }}
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#0A5EB7] file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:bg-[#084f9c]"
          />
          {heroPreviews.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {heroPreviews.map((src, index) => (
                <Image
                  key={src}
                  src={src}
                  alt={`Hero section hero image preview ${index + 1}`}
                  width={400}
                  height={220}
                  unoptimized
                  className="h-28 w-full rounded-lg border border-slate-200 object-cover"
                />
              ))}
            </div>
          )}
        </label>
      </div>

      <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
        {isCreated && onContinue && (
          <button
            type="button"
            onClick={onContinue}
            className="rounded-lg border border-[#0A5EB7] px-4 py-2.5 text-sm font-semibold text-[#0A5EB7] transition hover:bg-[#0A5EB7]/5"
          >
            Continue to Assign Users
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-[#0A5EB7] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#084f9c] focus:outline-none focus:ring-2 focus:ring-[#0A5EB7]/30 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating branch..." : "Create branch"}
        </button>
      </div>
    </form>
  );
}
