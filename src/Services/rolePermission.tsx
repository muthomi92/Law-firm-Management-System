export type Role = "super_admin" | "admin" | "lawyer" | "client"

export interface MenuAction {
  key: string
  label: string
  danger?: boolean
}

export const rolePermissions: Record<Role, string[]> = {
  super_admin: [
    "add_admin",
    "delete_admin",
    "add_lawyer",
    "delete_lawyer",
    "add_client",
    "delete_client",
    "view_audit_logs",
    "manage_users",
    "complete_case",
    "assign_case"
  ],

  admin: [
    "complete_case",
    "assign_case",
    "delete_case",
    "view_invoice",
    "manage_clients"
  ],

  lawyer: [
    "accept_case",
    "decline_case",
    "view_schedule",
    "reply_feedback"
  ],

  client: [
    "view_case",
    "file_complaint"
  ]
}

export const actionDefinitions: Record<string, MenuAction> = {
  // SUPER ADMIN
  add_admin: { key: "add_admin", label: "Add Admin" },
  delete_admin: { key: "delete_admin", label: "Delete Admin", danger: true },
