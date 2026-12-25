const router = require("express").Router();
const { getTenantModels } = require("../db");
const { ROLE_PERMISSIONS, ALL_PERMISSIONS } = require("../rbac");
const permission = require("../middleware/permission");

const BUILT_IN = Object.keys(ROLE_PERMISSIONS);

router.get("/", permission("users:read"), async (req, res) => {
  const { Role } = getTenantModels(req.tenant);
  const custom = await Role.find().sort("name");
  res.json({ builtIn: BUILT_IN, custom, allPermissions: ALL_PERMISSIONS });
});

router.post("/", permission("roles:manage"), async (req, res) => {
  const name = String(req.body.name || "").trim().toLowerCase();
  if (!/^[a-z][a-z0-9_-]{1,19}$/.test(name))
    return res.status(400).json({ message: "Role name: 2-20 letters, numbers, - or _, starting with a letter" });
  if (BUILT_IN.includes(name))
    return res.status(400).json({ message: "That name is used by a built-in role" });

  const permissions = (req.body.permissions || []).filter((p) => ALL_PERMISSIONS.includes(p));
  const { Role } = getTenantModels(req.tenant);
  if (await Role.findOne({ name }))
    return res.status(400).json({ message: "Role already exists" });

  await Role.create({ name, permissions });
  res.status(201).json({ message: `Role ${name} created` });
});

router.delete("/:id", permission("roles:manage"), async (req, res) => {
  const { Role, User } = getTenantModels(req.tenant);
  const role = await Role.findById(req.params.id);
  if (!role) return res.status(404).json({ message: "Role not found" });
  if (await User.countDocuments({ role: role.name }))
    return res.status(400).json({ message: "This role is assigned to users. Change their role first." });

  await role.deleteOne();
  res.json({ message: `Role ${role.name} deleted` });
});

module.exports = router;