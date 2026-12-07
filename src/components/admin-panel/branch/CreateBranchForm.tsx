// "use client";

// import { useEffect, useState, type FormEvent } from "react";
// import Image from "next/image";

// export type BranchEntityStatus = "ACTIVE" | "INACTIVE";

// export interface CreateBranchPayload {
//   name: string;
//   address: string;
//   phone: string;
//   email: string;
//   description: string;
//   entity_status: BranchEntityStatus;
//   is_head_office: false;
// }

// export type CreateBranchSubmission = CreateBranchPayload | FormData;

// interface CreateBranchFormProps {
//   onSubmit: (submission: CreateBranchSubmission) => void | Promise<void>;
//   onContinue?: () => void;
// }

// const fieldClass =
//   "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#0A5EB7] focus:ring-2 focus:ring-[#0A5EB7]/15";
// const textAreaClass =
//   "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-[#0A5EB7] focus:ring-2 focus:ring-[#0A5EB7]/15";

// export default function CreateBranchForm({
//   onSubmit,
//   onContinue,
// }: CreateBranchFormProps) {
//   const [image, setImage] = useState<File | null>(null);
//   const [imagePreview, setImagePreview] = useState<string | null>(null);
//   const [error, setError] = useState("");
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [isCreated, setIsCreated] = useState(false);

//   useEffect(
//     () => () => {
//       if (imagePreview) URL.revokeObjectURL(imagePreview);
//     },
//     [imagePreview],
//   );

//   function selectImage(file: File | null) {
//     if (imagePreview) URL.revokeObjectURL(imagePreview);
//     setImage(file);
//     setImagePreview(file ? URL.createObjectURL(file) : null);
//     setError("");
//     setIsCreated(false);
//   }

//   async function submitForm(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     const form = event.currentTarget;

//     if (!form.checkValidity()) {
//       setError("Complete the required fields and enter a valid email address.");
//       form.reportValidity();
//       return;
//     }

//     const values = new FormData(form);
//     const payload: CreateBranchPayload = {
//       name: String(values.get("name") ?? "").trim(),
//       address: String(values.get("address") ?? "").trim(),
//       phone: String(values.get("phone") ?? "").trim(),
//       email: String(values.get("email") ?? "").trim(),
//       description: String(values.get("description") ?? "").trim(),
//       entity_status:
//         values.get("entity_status") === "INACTIVE" ? "INACTIVE" : "ACTIVE",
//       is_head_office: false,
//     };

//     setError("");
//     setIsSubmitting(true);
//     setIsCreated(false);

//     try {
//       if (image) {
//         values.set("name", payload.name);
//         values.set("address", payload.address);
//         values.set("phone", payload.phone);
//         values.set("email", payload.email);
//         values.set("description", payload.description);
//         values.set("entity_status", payload.entity_status);
//         values.set("is_head_office", "false");
//         values.set("files", image);
//         await onSubmit(values);
//       } else {
//         await onSubmit(payload);
//       }

//       setIsCreated(true);
//     } catch (submitError) {
//       setError(
//         submitError instanceof Error
//           ? submitError.message
//           : "The branch could not be created. Please try again.",
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   }

//   return (
//     <form
//       onSubmit={submitForm}
//       onChange={() => {
//         setError("");
//         setIsCreated(false);
//       }}
//       noValidate
//       className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
//     >
//       <div>
//         <h2 className="text-lg font-semibold text-slate-900">
//           Create branch
//         </h2>
//         <p className="mt-1 text-sm text-slate-500">
//           Enter the branch details and optional hero image.
//         </p>
//       </div>

//       {error && (
//         <p
//           role="alert"
//           className="rounded-lg border border-[#E62214]/25 bg-[#E62214]/5 px-3 py-2 text-sm text-[#E62214]"
//         >
//           {error}
//         </p>
//       )}
//       {isCreated && (
//         <p
//           role="status"
//           className="rounded-lg border border-[#0A5EB7]/20 bg-[#0A5EB7]/5 px-3 py-2 text-sm text-[#0A5EB7]"
//         >
//           Branch created successfully.
//         </p>
//       )}

//       <div className="grid gap-4 sm:grid-cols-2">
//         <label className="text-sm font-medium text-slate-700">
//           Branch name
//           <input
//             name="name"
//             type="text"
//             required
//             className={fieldClass}
//             placeholder="Central Learning Centre"
//           />
//         </label>
//         <label className="text-sm font-medium text-slate-700">
//           Address
//           <input
//             name="address"
//             type="text"
//             className={fieldClass}
//             placeholder="Street address, city"
//           />
//         </label>
//         <label className="text-sm font-medium text-slate-700">
//           Phone
//           <input
//             name="phone"
//             type="text"
//             className={fieldClass}
//             placeholder="+977 1 555 0101"
//           />
//         </label>
//         <label className="text-sm font-medium text-slate-700">
//           Email
//           <input
//             name="email"
//             type="email"
//             className={fieldClass}
//             placeholder="branch@example.edu"
//           />
//         </label>
//         <label className="text-sm font-medium text-slate-700 sm:col-span-2">
//           Entity status
//           <select
//             name="entity_status"
//             required
//             defaultValue="ACTIVE"
//             className={fieldClass}
//           >
//             <option value="ACTIVE">Active</option>
//             <option value="INACTIVE">Inactive</option>
//           </select>
//         </label>
//         <label className="text-sm font-medium text-slate-700 sm:col-span-2">
//           Description
//           {/* Replace this textarea with the React Quill component when ready. */}
//           <textarea
//             name="description"
//             rows={5}
//             className={textAreaClass}
//             placeholder="Describe this branch and its programs."
//           />
//         </label>
//         <label className="text-sm font-medium text-slate-700 sm:col-span-2">
//           Hero section image
//           <input
//             name="files"
//             type="file"
//             accept="image/*"
//             onChange={(event) => {
//               const file = event.currentTarget.files?.[0] ?? null;
//               if (file && !file.type.startsWith("image/")) {
//                 event.currentTarget.value = "";
//                 selectImage(null);
//                 setError("Choose a valid image file.");
//                 return;
//               }
//               selectImage(file);
//             }}
//             className="mt-1 block w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#0A5EB7] file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:bg-[#084f9c]"
//           />
//           {imagePreview && (
//             <Image
//               src={imagePreview}
//               alt="Selected branch hero preview"
//               width={800}
//               height={320}
//               unoptimized
//               className="mt-3 h-40 w-full rounded-lg border border-slate-200 object-cover"
//             />
//           )}
//         </label>
//       </div>

//       <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
//         {isCreated && onContinue && (
//           <button
//             type="button"
//             onClick={onContinue}
//             className="rounded-lg border border-[#0A5EB7] px-4 py-2.5 text-sm font-semibold text-[#0A5EB7] transition hover:bg-[#0A5EB7]/5"
//           >
//             Continue to Assign Users
//           </button>
//         )}
//         <button
//           type="submit"
//           disabled={isSubmitting}
//           className="rounded-lg bg-[#0A5EB7] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#084f9c] focus:outline-none focus:ring-2 focus:ring-[#0A5EB7]/30 disabled:cursor-not-allowed disabled:opacity-60"
//         >
//           {isSubmitting ? "Creating branch..." : "Create branch"}
//         </button>
//       </div>
//     </form>
//   );
// }
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";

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
  onSubmit: (submission: CreateBranchSubmission) => void | Promise<void>;
  onContinue?: () => void;
}

const fieldClass =
  "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#0A5EB7] focus:ring-2 focus:ring-[#0A5EB7]/15";
const textAreaClass =
  "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-[#0A5EB7] focus:ring-2 focus:ring-[#0A5EB7]/15";

export default function CreateBranchForm({
  onSubmit,
  onContinue,
}: CreateBranchFormProps) {
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [heroImages, setHeroImages] = useState<File[]>([]);
  const [heroPreviews, setHeroPreviews] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCreated, setIsCreated] = useState(false);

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

    try {
      if (thumbnail || heroImages.length > 0) {
        const formData = new FormData();
        formData.set("name", payload.name);
        formData.set("address", payload.address);
        formData.set("phone", payload.phone);
        formData.set("email", payload.email);
        formData.set("description", payload.description);
        formData.set("entity_status", payload.entity_status);
        formData.set("is_head_office", "false");

        if (thumbnail) {
          formData.set("thumbnail", thumbnail);
        }

        for (const file of heroImages) {
          formData.append("hero_images", file);
        }

        await onSubmit(formData);
      } else {
        await onSubmit(payload);
      }

      setIsCreated(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "The branch could not be created. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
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
          Branch created successfully.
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
  