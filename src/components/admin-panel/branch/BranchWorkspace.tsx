"use client";

import { useState } from "react";
import BranchAssignModal from "./BranchAssignModal";
import BranchAssignmentsTable from "./BranchAssignmentsTable";
import CreateBranchPanel from "./CreateBranchPanel";
import { useBranches } from "@/hooks/branch.hook";
import type { ApiBranchItem } from "@/services/branch.service";
import {
  sampleBranchAssignments,
  sampleBranches,
  sampleBranchUsers,
  type Branch,
  type BranchAssignment,
  type BranchAssignmentValues,
  type BranchRole,
} from "./sampleBranchData";

interface BranchWorkspaceProps {
  initialStep?: 1 | 2;
}

export default function BranchWorkspace({
  initialStep = 1,
}: BranchWorkspaceProps) {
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
