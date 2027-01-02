const express = require("express");
const { getTenantModels } = require("../db");
const { getPermissions } = require("../rbac");
const { getActivityModel } = require("../middleware/activity");

const router = express.Router();


router.get("/", async (req, res) => {
  try {
    const { User } = getTenantModels(req.tenant);
    const me = await User.findById(req.user.id);
    const permissions = me ? await getPermissions(req.tenant, me.role) : [];
    if (!permissions.includes("settings:edit")) {
      return res.status(403).json({ message: "You are not allowed to see the activity log" });
    }
    const Activity = getActivityModel(req.tenant);
    const items = await Activity.find().sort({ createdAt: -1 }).limit(100);
    res.json(items);
  } catch (err) {
    console.error("[activity] read error:", err.message);
    res.status(500).json({ message: "Could not load the activity log" });
  }
});

module.exports = router;