const Tenant = require("../models/Tenant");

module.exports = async (req, res, next) => {
  const subdomain = req.hostname.split(".")[0];
  const tenant = await Tenant.findOne({ subdomain });
  if (!tenant) return res.status(404).json({ message: "Company not found" });
  req.tenant = tenant;
  next();
};