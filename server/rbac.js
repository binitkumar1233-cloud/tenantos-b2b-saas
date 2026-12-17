const ROLE_PERMISSIONS = {
  admin: ["users:read", "users:update", "users:invite", "billing:edit", "settings:edit"],
  manager: ["users:read"],
  viewer: ["users:read"],
};

function can(role, permission) {
  return (ROLE_PERMISSIONS[role] || []).includes(permission);
}

module.exports = { ROLE_PERMISSIONS, can };