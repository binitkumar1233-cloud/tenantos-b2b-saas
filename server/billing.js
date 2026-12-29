

const PRICE_PER_REQUEST = 0.01; // dollars per API request
const METER_EVENT_NAME = "api_requests";

const useStripe = !!(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID);
const stripe = useStripe ? require("stripe")(process.env.STRIPE_SECRET_KEY) : null;

async function createCustomer(tenant) {
  if (useStripe) {
    const c = await stripe.customers.create({
      name: tenant.name,
      metadata: { subdomain: tenant.subdomain },
    });
    return c.id;
  }
  return `sim_cus_${tenant.subdomain}`;
}

async function createSubscription(customerId) {
  if (useStripe) {
    const s = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: process.env.STRIPE_PRICE_ID }],
      collection_method: "send_invoice",
      days_until_due: 30,
    });
    return s.id;
  }
  return `sim_sub_${Date.now()}`;
}

async function cancelSubscription(subscriptionId) {
  if (useStripe && subscriptionId) {
    await stripe.subscriptions.cancel(subscriptionId);
  }
}

// Used by the cron job on Day 13
async function sendUsage(customerId, quantity) {
  if (useStripe) {
    await stripe.billing.meterEvents.create({
      event_name: METER_EVENT_NAME,
      payload: { stripe_customer_id: customerId, value: String(quantity) },
    });
    return;
  }
  console.log(`[simulated Stripe] meter event ${METER_EVENT_NAME}: ${quantity} for ${customerId}`);
}

module.exports = {
  mode: useStripe ? "stripe" : "simulated",
  PRICE_PER_REQUEST,
  createCustomer,
  createSubscription,
  cancelSubscription,
  sendUsage,
};