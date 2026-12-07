// "use client";

// import { motion } from "framer-motion";
// import Image from "next/image";
// import { useState } from "react";
// import {
//   adminStaggerContainerVariants,
//   adminStaggerItemVariants,
// } from "../admin-motion";
// import BranchContentForm from "./BranchContentForm";
// import type { ApiBranchItem } from "@/services/branch.service";

// interface CreateBranchPanelProps {
//   branches: ApiBranchItem[];
//   isLoading: boolean;
//   error: Error | null;
// }

// export default function CreateBranchPanel({
//   branches,
//   isLoading,
//   error,
// }: CreateBranchPanelProps) {
//   const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
//   const editingBranch =
//     branches.find((branch) => branch.branch_id === editingBranchId) ?? null;

//   return (
//     <motion.div
//       variants={adminStaggerContainerVariants}
//       initial="hidden"
//       animate="visible"
//       className="grid gap-4 xl:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.25fr)]"
//     >
//       <motion.section
//         variants={adminStaggerItemVariants}
//         className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
//       >
//         <div className="mb-4">
//           <h2 className="text-lg font-semibold text-slate-900">
//             Existing branches
//           </h2>
//           <p className="mt-1 text-sm text-slate-500">
//             Branch records loaded from the API.
//           </p>
//         </div>

//         {isLoading && (
//           <p role="status" className="py-6 text-center text-sm text-slate-500">
//             Loading branches...
//           </p>
//         )}

//         {error && (
//           <p
//             role="alert"
//             className="rounded-lg border border-[#E62214]/20 bg-[#E62214]/5 p-3 text-sm text-[#E62214]"
//           >
//             {error.message || "Branches could not be loaded."}
//           </p>
//         )}

//         {!isLoading && !error && branches.length === 0 && (
//           <p className="py-6 text-center text-sm text-slate-500">
//             No branches have been created yet.
//           </p>
//         )}

//         {/* {!isLoading && branches.length > 0 && (
//           <div className="space-y-2.5">
//             {branches.map((branch, branchIndex) => {
//               const isSelected = branch.branch_id === editingBranchId;
//               const isActive = branch.entity_status === "ACTIVE";

//               return (
//                 <motion.article
//                   key={branch.branch_id}
//                   variants={adminStaggerItemVariants}
//                   initial="hidden"
//                   animate="visible"
//                   transition={{
//                     duration: 0.24,
//                     ease: "easeOut",
//                     delay: Math.min(branchIndex * 0.025, 0.18),
//                   }}
//                   whileHover={{
//                     y: -2,
//                     boxShadow: "0 8px 18px rgba(15, 23, 42, 0.08)",
//                   }}
//                   className={`rounded-lg border p-3 ${
//                     isSelected
//                       ? "border-[#0A5EB7]/40 bg-[#0A5EB7]/5"
//                       : "border-slate-200 bg-white"
//                   }`}
//                 >
//                   <div className="flex items-start gap-3">
//                     {branch.thumbnail ? (
//                       <Image
//                         src={branch.thumbnail}
//                         alt=""
//                         width={64}
//                         height={64}
//                         unoptimized
//                         className="h-16 w-16 shrink-0 rounded-md object-cover"
//                       />
//                     ) : (
//                       <div
//                         aria-hidden="true"
//                         className="h-16 w-16 shrink-0 rounded-md bg-slate-100"
//                       />
//                     )}
//                     <div className="min-w-0 flex-1">
//                       <div className="flex flex-wrap items-center justify-between gap-2">
//                         <h3 className="font-semibold text-slate-900">
//                           {branch.name}
//                         </h3>
//                         <span
//                           className={`rounded-full px-2.5 py-1 text-xs font-medium ${
//                             isActive
//                               ? "bg-emerald-50 text-emerald-700"
//                               : "bg-slate-100 text-slate-600"
//                           }`}
//                         >
//                           {branch.entity_status}
//                         </span>
//                       </div>
//                       <p className="mt-1 text-sm text-slate-500">
//                         {branch.address}
//                       </p>
//                       {branch.is_head_office && (
//                         <span className="mt-2 inline-flex rounded-full bg-[#0A5EB7]/10 px-2 py-1 text-xs font-medium text-[#0A5EB7]">
//                           Head office
//                         </span>
//                       )}
//                     </div>
//                   </div>

//                   {branch.description && (
//                     <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600">
//                       {branch.description}
//                     </p>
//                   )}
//                   <div className="mt-2 grid gap-1 text-xs text-slate-500 sm:grid-cols-2">
//                     <p>
//                       <span className="font-semibold text-slate-700">
//                         Phone:
//                       </span>{" "}
//                       {branch.phone || "—"}
//                     </p>
//                     <p className="truncate">
//                       <span className="font-semibold text-slate-700">
//                         Email:
//                       </span>{" "}
//                       {branch.email || "—"}
//                     </p>
//                   </div>
//                   <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
//                     <span>ID: {branch.branch_id}</span>
//                     <span className="truncate">{branch.slug}</span>
//                     <span>
//                       {branch.hero_images.length} hero{" "}
//                       {branch.hero_images.length === 1 ? "image" : "images"}
//                     </span>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={() => setEditingBranchId(branch.branch_id)}
//                     className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
//                   >
//                     Edit details
//                   </button>
//                 </motion.article>
//               );
//             })}
//           </div>
//         )} */}
//       </motion.section>

//       <motion.section
//         variants={adminStaggerItemVariants}
//         className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
//       >
//         <div className="mb-3 flex justify-end">
//           <button
//             type="button"
//             onClick={() => setEditingBranchId(null)}
//             className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
//           >
//             New branch
//           </button>
//         </div>
//         <BranchContentForm
//           key={editingBranch?.branch_id ?? "new-branch"}
//           branch={editingBranch}
//         />
//       </motion.section>
//     </motion.div>
//   );
// }
"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { useDeleteBranch } from "@/hooks/branch.hook";
import {
  adminStaggerContainerVariants,
  adminStaggerItemVariants,
} from "../admin-motion";
import BranchContentForm from "./BranchContentForm";
import type { ApiBranchItem } from "@/services/branch.service";

interface CreateBranchPanelProps {
  branches: ApiBranchItem[];
  isLoading: boolean;
  error: Error | null;
}

export default function CreateBranchPanel({
  branches,
  isLoading,
  error,
}: CreateBranchPanelProps) {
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
                      className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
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
