const mongoose = require("mongoose");

module.exports = mongoose.model("Tenant", new mongoose.Schema({
  name: { type: String, required: true },
  subdomain: { type: String, required: true, unique: true },
  dbName: { type: String, required: true },
}));