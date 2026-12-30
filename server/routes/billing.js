const express = require("express");
const mongoose = require("mongoose");
const { getTenantModels } = require("../db");
const { getPermissions } = require("../rbac");
const billing = require("../billing");
const { syncUsage } = require("../jobs/syncUsage");

const router = express.Router();

// The Tenant model is created in models/Tenant.js; get it by name
const Tenant = () => mongoose.model("Tenant");

// Only users with billing:edit can use these routes
router.use(async (req, res, next) => {
  try {
    const { User } = getTenantModels(req.tenant);
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: "User not found" });
    const perms = await getPermissions(req.tenant, user.role);
    if (!perms.includes("billing:edit")) {
      return res.status(403).json({ message: "You don't have permission: billing:edit" });
    }
    next();
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

async function summary(tenantId) {
  const t = await Tenant().findById(tenantId).lean();
  if (!t) throw new Error("Company not found in database");
  const b = t.billing || {};
  const usage = b.usage || 0;
  const reported = b.reportedUsage || 0;
  return {
    mode: billing.mode,
    plan: b.plan || "free",
    customerId: b.customerId || "",
    subscriptionId: b.subscriptionId || "",
    usage,
    reported,
    pending: usage - reported,
    pricePerRequest: billing.PRICE_PER_REQUEST,
    estimatedCost: Number((usage * billing.PRICE_PER_REQUEST).toFixed(2)),
  };
}

router.get("/", async (req, res) => {
  try {
    res.json(await summary(req.tenant._id));
  } catch (err) {
    console.error("billing load error:", err.message);
    res.status(500).json({ message: "Could not load billing: " + err.message });
  }
});

router.post("/subscribe", async (req, res) => {
  try {
    const current = await summary(req.tenant._id);
    if (current.plan === "metered") {
      return res.status(400).json({ message: "Already on the metered plan" });
    }
    const customerId = await billing.createCustomer(req.tenant);
    const subscriptionId = await billing.createSubscription(customerId);

    const result = await Tenant().updateOne(
      { _id: req.tenant._id },
      {
        $set: {
          "billing.plan": "metered",
          "billing.customerId": customerId,
          "billing.subscriptionId": subscriptionId,
          "billing.usage": 0,
          "billing.reportedUsage": 0,
        },
      }
    );

    if (!result.matchedCount) {
      return res.status(500).json({ message: "Company was not found, nothing saved" });
    }
    res.json({ message: "Metered plan started" });
  } catch (err) {
    console.error("subscribe error:", err.message);
    res.status(500).json({ message: "Could not start plan: " + err.message });
  }
});

router.post("/cancel", async (req, res) => {
  try {
    const current = await summary(req.tenant._id);
    if (current.plan !== "metered") {
      return res.status(400).json({ message: "No active plan" });
    }
    await billing.cancelSubscription(current.subscriptionId);
    await Tenant().updateOne({ _id: req.tenant._id }, { $set: { "billing.plan": "free" } });
    res.json({ message: "Plan cancelled" });
  } catch (err) {
    console.error("cancel error:", err.message);
    res.status(500).json({ message: "Could not cancel plan: " + err.message });
  }
});

// "Sync now": send this company's unreported usage right away
router.post("/sync", async (req, res) => {
  try {
    const current = await summary(req.tenant._id);
    if (current.plan !== "metered") {
      return res.status(400).json({ message: "Start the metered plan first" });
    }
    const synced = await syncUsage(req.tenant._id);
    res.json({ message: synced ? "Usage sent to billing provider" : "Nothing new to send" });
  } catch (err) {
    console.error("sync error:", err.message);
    res.status(500).json({ message: "Could not sync usage: " + err.message });
  }
});

module.exports = router;