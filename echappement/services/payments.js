import "server-only";

/*
  Payment providers. The store ships with one: "manual". It takes no money and never marks an
  order paid; a client advisor confirms payment (bank transfer or in-boutique) and records it
  in Admin → Orders.

  To add a real gateway (Stripe, Adyen, …) implement the same interface:
    id                        stored on Order.paymentProvider
    start(order)              called after the order is created; returns what the client
                              should do next, e.g. { type: "redirect", url } to a hosted
                              checkout, or { type: "instructions", message }
    and add a webhook route that verifies the provider's signature and only then moves the
    order to PAID. Never mark an order paid from the browser.
*/
const manual = {
  id: "manual",
  label: "Advisor-assisted payment",
  instructions(order) {
    return `Order ${order.number} is reserved and awaiting payment. A client advisor will contact you to arrange bank transfer or payment in the boutique. Nothing has been charged.`;
  },
  async start(order) {
    return { type: "instructions", message: manual.instructions(order) };
  },
};

const PROVIDERS = { manual };

export function getPaymentProvider() {
  const id = process.env.PAYMENT_PROVIDER || "manual";
  const provider = PROVIDERS[id];
  if (!provider) throw new Error(`Unknown PAYMENT_PROVIDER "${id}".`);
  return provider;
}

// What an awaiting-payment order page should tell the client, for the provider it was placed with.
export function paymentInstructions(order) {
  return PROVIDERS[order.paymentProvider]?.instructions?.(order) ?? null;
}

export function paymentLabel(id) {
  return PROVIDERS[id]?.label ?? id;
}
