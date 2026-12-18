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
});

module.exports = mongoose.model("Tenant", tenantSchema);