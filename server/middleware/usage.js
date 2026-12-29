const mongoose = require("mongoose");

// Counts one API request for the company, but only when it has the metered plan
module.exports = (req, res, next) => {
  if (req.tenant && req.tenant.billing && req.tenant.billing.plan === "metered") {
    mongoose
      .model("Tenant")
      .updateOne({ _id: req.tenant._id }, { $inc: { "billing.usage": 1 } })
      .catch(() => {});
  }
  next();
};
