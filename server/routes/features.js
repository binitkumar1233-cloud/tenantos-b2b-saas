const router = require("express").Router();
const Tenant = require("../models/Tenant");
const permission = require("../middleware/permission");

const KEYS = ["invites", "analytics"];

const pick = (t) => ({
  invites: t.features?.invites ?? true,
  analytics: t.features?.analytics ?? false,
});

router.get("/", async (req, res) => {
  const tenant = await Tenant.findById(req.tenant._id);
  res.json(pick(tenant));
});

router.patch("/", permission("settings:edit"), async (req, res) => {
  const tenant = await Tenant.findById(req.tenant._id);
  for (const key of KEYS) {
    if (typeof req.body[key] === "boolean") tenant.set(`features.${key}`, req.body[key]);
  }
  await tenant.save();
  res.json(pick(tenant));
});

module.exports = router;