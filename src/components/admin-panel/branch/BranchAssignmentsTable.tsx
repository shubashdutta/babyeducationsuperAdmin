"use client";

import { useState } from "react";
import type {
  Branch,
  BranchAssignment,
  BranchRole,
  BranchUser,
} from "./sampleBranchData";

interface BranchAssignmentsTableProps {
  branches: Branch[];
  users: BranchUser[];
  assignments: BranchAssignment[];
  onAddAssignment: () => void;
  onTransferAssignment: (assignment: BranchAssignment) => void;
  onRoleChange: (assignmentId: number, role: BranchRole) => void;
  onDeactivate: (assignmentId: number) => void;
}

const selectClass =
  "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#0A5EB7] focus:ring-2 focus:ring-[#0A5EB7]/15";

export default function BranchAssignmentsTable({
  branches,
  users,
  assignments,
  onAddAssignment,
  onTransferAssignment,
  onRoleChange,
  onDeactivate,
}: BranchAssignmentsTableProps) {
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
            className={`${selectClass} mt-1 block min-w-48`}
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
            className={`${selectClass} mt-1 block min-w-40`}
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
            className={`${selectClass} mt-1 block min-w-36`}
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
                      {branch?.branch_code ?? `branch_id: ${assignment.branch_id}`}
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
