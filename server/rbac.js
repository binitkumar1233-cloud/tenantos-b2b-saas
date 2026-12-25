const { getTenantModels } = require("./db");

const ROLE_PERMISSIONS = {
  admin: ["users:read", "users:update", "users:invite", "roles:manage", "billing:edit", "settings:edit"],
  manager: ["users:read"],
  viewer: ["users:read"],
};

const ALL_PERMISSIONS = [
  "users:read",
  "users:update",
  "users:invite",
  "roles:manage",
  "billing:edit",
  "settings:edit",
];

async function getPermissions(tenant, roleName) {
  if (ROLE_PERMISSIONS[roleName]) return ROLE_PERMISSIONS[roleName];
  const { Role } = getTenantModels(tenant);
  const role = await Role.findOne({ name: roleName });
  return role ? role.permissions : [];
}

module.exports = { ROLE_PERMISSIONS, ALL_PERMISSIONS, getPermissions };