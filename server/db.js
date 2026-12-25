const mongoose = require("mongoose");
const userSchema = require("./models/userSchema");
const roleSchema = require("./models/roleSchema");

function getTenantModels(tenant) {
  const conn = mongoose.connection.useDb(tenant.dbName, { useCache: true });
  return {
    User: conn.models.User || conn.model("User", userSchema),
    Role: conn.models.Role || conn.model("Role", roleSchema),
  };
}

module.exports = { getTenantModels };