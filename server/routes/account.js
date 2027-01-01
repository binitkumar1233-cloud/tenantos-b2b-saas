const express = require("express");
const bcrypt = require("bcryptjs");
const { getTenantModels } = require("../db");

const router = express.Router();

// Change my own name
router.put("/profile", async (req, res) => {
  try {
    const name = (req.body.name || "").trim();
    if (name.length < 2) {
      return res.status(400).json({ message: "Name must have at least 2 letters" });
    }
    const { User } = getTenantModels(req.tenant);
    const user = await User.findByIdAndUpdate(req.user.id, { name }, { new: true });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Name saved", name: user.name });
  } catch (err) {
    console.error("[account profile]", err.message);
    res.status(500).json({ message: "Could not save the name" });
  }
});

// Change my own password (the current password is needed)
router.put("/password", async (req, res) => {
  try {
    console.log("[account password] request from user", req.user.id);
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Fill in both passwords" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must have at least 6 characters" });
    }
    if (newPassword === currentPassword) {
      return res.status(400).json({ message: "New password must be different" });
    }

    const { User } = getTenantModels(req.tenant);
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const ok = await bcrypt.compare(currentPassword, user.password);
    if (!ok) return res.status(400).json({ message: "Current password is wrong" });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Password changed" });
  } catch (err) {
    console.error("[account password]", err.message);
    res.status(500).json({ message: "Could not change the password" });
  }
});

module.exports = router;
