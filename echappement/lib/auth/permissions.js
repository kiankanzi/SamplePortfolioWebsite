/*
  Role-based permissions. ADMIN can do everything; STAFF runs the boutique (catalogue, media,
  3D models, orders) but can't manage people or site settings; CUSTOMER has no admin access.
  This file has no server imports so the admin UI can hide controls a role can't use. Hiding
  is cosmetic only: every action and route handler checks again with lib/auth/guards.js.
*/
export const PERMISSIONS = {
  "admin:access": ["ADMIN", "STAFF"],
  "catalog:write": ["ADMIN", "STAFF"],
  "media:write": ["ADMIN", "STAFF"],
  "orders:read": ["ADMIN", "STAFF"],
  "orders:write": ["ADMIN", "STAFF"],
  "users:read": ["ADMIN", "STAFF"],
  "users:write": ["ADMIN"],
  "settings:write": ["ADMIN"],
};

export function can(user, permission) {
  return Boolean(user && user.status === "ACTIVE" && PERMISSIONS[permission]?.includes(user.role));
}
