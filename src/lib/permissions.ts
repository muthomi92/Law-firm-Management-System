// src/lib/permissions.ts
import type { User } from "@/context/AuthContext"; // assume User has { role: UserRole; id: string; ... }

export type Permission =
  | "cases:approve"             // Admin only
  | "cases:assign_lawyer"       // Admin only
  | "schedule:set"              // Admin only
  | "users:view_all"            // Admin only
  | "audit_logs:view"           // Admin only
  | "complaints:handle"         // Admin only
  | "cases:view_assigned"       // Lawyer — only assigned cases
  | "cases:accept_decline"      // Lawyer
  | "cases:add_notes"           // Lawyer
  | "cases:update_status"       // Lawyer
  | "cases:create_request"      // Client
  | "cases:view_own"            // Client — only their cases
  | "feedback:leave"            // Client
  | "complaint:file"            // Client
  // Add more as needed: "cases:view_detail", "documents:upload", etc.

export function can(user: User | null | undefined, permission: Permission): boolean {
  if (!user) return false;

  switch (permission) {
    // ── Admin ───────────────────────────────────────
    case "cases:approve":
    case "cases:assign_lawyer":
    case "schedule:set":
    case "users:view_all":
    case "audit_logs:view":
    case "complaints:handle":
      return user.role === "ADMIN";

    // ── Lawyer ──────────────────────────────────────
    case "cases:view_assigned":
    case "cases:accept_decline":
    case "cases:add_notes":
    case "cases:update_status":
      return user.role === "LAWYER";

    // ── Client ──────────────────────────────────────
    case "cases:create_request":
    case "cases:view_own":
    case "feedback:leave":
    case "complaint:file":
      return user.role === "CLIENT";

    default:
      // Unknown permission → deny by default (fail closed)
      return false;
  }
}

// Convenience overload for ownership-based permissions
export function canViewCase(
  user: User | null | undefined,
  caseOwnerId: string | undefined,
  assignedLawyerId: string | undefined,
): boolean {
  if (!user) return false;

  if (user.role === "ADMIN") return true; // Admin sees everything

  if (user.role === "LAWYER") {
    return assignedLawyerId === user.id;
  }

  if (user.role === "CLIENT") {
    return caseOwnerId === user.id;
  }

  return false;
}