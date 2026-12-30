const mongoose = require("mongoose");
const billing = require("../billing");

let running = false;

async function syncUsage(onlyTenantId) {
  if (running) return 0;
  running = true;
  let synced = 0;
  try {
    const Tenant = mongoose.model("Tenant");
    const filter = { "billing.plan": "metered" };
    if (onlyTenantId) filter._id = onlyTenantId;

    const tenants = await Tenant.find(filter).lean();
    for (const t of tenants) {
      const b = t.billing || {};
      const pending = (b.usage || 0) - (b.reportedUsage || 0);
      if (pending <= 0 || !b.customerId) continue;
      try {
        await billing.sendUsage(b.customerId, pending);
        // only mark as sent after the provider accepted it
        await Tenant.updateOne(
          { _id: t._id },
          { $inc: { "billing.reportedUsage": pending } }
        );
        synced++;
        console.log(`[billing sync] ${t.subdomain}: sent ${pending} requests`);
      } catch (err) {
        console.error(`[billing sync] ${t.subdomain} failed:`, err.message);
      }
    }
  } finally {
    running = false;
  }
  return synced;
}

module.exports = { syncUsage };