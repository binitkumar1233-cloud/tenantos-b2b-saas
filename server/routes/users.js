const router = require("express").Router();
const { getTenantModels } = require("../db");
const permission = require("../middleware/permission");

router.get("/", permission("users:read"), async (req, res) => {
  const { User } = getTenantModels(req.tenant);
  res.json(await User.find().select("-password"));
});

router.patch("/:id/role", permission("users:update"), async (req, res) => {
  const { role } = req.body;
  if (!["admin", "manager", "viewer"].includes(role))
    return res.status(400).json({ message: "Invalid role" });
  if (req.params.id === req.user.id)
    return res.status(400).json({ message: "You cannot change your own role" });

  const { User } = getTenantModels(req.tenant);
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ message: `Role changed to ${role}` });
});

module.exports = router;