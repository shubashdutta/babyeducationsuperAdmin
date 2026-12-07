"use client";

import { useState, type FormEvent } from "react";
import type {
  Branch,
  BranchAssignment,
  BranchAssignmentValues,
  BranchRole,
  BranchUser,
} from "./sampleBranchData";

interface BranchAssignModalProps {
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
}

const fieldClass =
  "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-[#0A5EB7] focus:ring-2 focus:ring-[#0A5EB7]/15";

export default function BranchAssignModal({
  branches,
  users,
  assignments,
  selectedBranchId,
  assignment,
  onClose,
  onSave,
}: BranchAssignModalProps) {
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
              className={fieldClass}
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
              className={fieldClass}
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
              className={fieldClass}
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
                className={fieldClass}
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
