const { can } = require("../rbac");
const { getTenantModels } = require("../db");

module.exports = (permission) => async (req, res, next) => {
  const { User } = getTenantModels(req.tenant);
  const user = await User.findById(req.user.id);
  if (!user || !can(user.role, permission))
    return res.status(403).json({ message: `You don't have permission: ${permission}` });
  next();
};