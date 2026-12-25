const router = require("express").Router();
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const Tenant = require("../models/Tenant");
const { getTenantModels } = require("../db");
const { ROLE_PERMISSIONS } = require("../rbac");
const permission = require("../middleware/permission");

const BUILT_IN = Object.keys(ROLE_PERMISSIONS);

async function validRole(req, role) {
  if (BUILT_IN.includes(role)) return true;
  const { Role } = getTenantModels(req.tenant);
  return !!(await Role.findOne({ name: role }));
}

router.get("/", permission("users:read"), async (req, res) => {
  const { User } = getTenantModels(req.tenant);
  res.json(await User.find().select("-password"));
});

router.post("/invite", permission("users:invite"), async (req, res) => {
  const tenant = await Tenant.findById(req.tenant._id);
  if (tenant.features?.invites === false)
    return res.status(403).json({ message: "Invites are turned off for this company" });

  const { name, email, role } = req.body;
  if (!name || !email)
    return res.status(400).json({ message: "Name and email are required" });
  if (!/^\S+@\S+\.\S+$/.test(email))
    return res.status(400).json({ message: "Enter a valid email address" });

  const userRole = role || "viewer";
  if (!(await validRole(req, userRole)))
    return res.status(400).json({ message: "Invalid role" });

  const { User } = getTenantModels(req.tenant);
  if (await User.findOne({ email }))
    return res.status(400).json({ message: "Email already registered" });

  const tempPassword = crypto.randomBytes(4).toString("hex");
  await User.create({
    name,
    email,
    password: await bcrypt.hash(tempPassword, 10),
    role: userRole,
  });
  res.status(201).json({ message: `Invited ${email}`, tempPassword });
});

router.patch("/:id/role", permission("users:update"), async (req, res) => {
  const { role } = req.body;
  if (!(await validRole(req, role)))
    return res.status(400).json({ message: "Invalid role" });
  if (req.params.id === req.user.id)
    return res.status(400).json({ message: "You cannot change your own role" });

  const { User } = getTenantModels(req.tenant);
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ message: `Role changed to ${role}` });
});

module.exports = router;