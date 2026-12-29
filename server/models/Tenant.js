const mongoose = require("mongoose");

const tenantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  subdomain: { type: String, required: true, unique: true },
  dbName: { type: String, required: true },
  primaryColor: { type: String, default: "#2563eb" },
  logoUrl: { type: String, default: "" },
  features: {
    invites: { type: Boolean, default: true },
    analytics: { type: Boolean, default: false },
  },
  billing: {
    plan: { type: String, default: "free" },
    customerId: { type: String, default: "" },
    subscriptionId: { type: String, default: "" },
    usage: { type: Number, default: 0 },
    reportedUsage: { type: Number, default: 0 },
  },
});

module.exports = mongoose.models.Tenant || mongoose.model("Tenant", tenantSchema);
