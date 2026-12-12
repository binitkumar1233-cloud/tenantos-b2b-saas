const mongoose = require("mongoose");
const userSchema = require("./models/userSchema");

function getTenantModels(tenant) {
  const db = mongoose.connection.useDb(tenant.dbName, { useCache: true });
  return { User: db.models.User || db.model("User", userSchema) };
}

module.exports = { getTenantModels };