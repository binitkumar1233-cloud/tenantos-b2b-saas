const { getPermissions } = require("../rbac");
const { getTenantModels } = require("../db");

module.exports = (permission) => async (req, res, next) => {
  const { User } = getTenantModels(req.tenant);
  const user = await User.findById(req.user.id);
  const perms = user ? await getPermissions(req.tenant, user.role) : [];
  if (!perms.includes(permission))
    return res.status(403).json({ message: `You don't have permission: ${permission}` });
  next();
};