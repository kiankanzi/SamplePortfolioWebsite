// Formatting helpers shared by server and client components.

const money = new Map();
export function formatPrice(cents, currency = "USD") {
  if (!money.has(currency)) {
    money.set(currency, new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }));
  }
  return money.get(currency).format(Math.round(cents / 100));
}

export function formatPriceExact(cents, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export function formatDate(value) {
  return dateFmt.format(new Date(value));
}

const dateTimeFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});
export function formatDateTime(value) {
  return `${dateTimeFmt.format(new Date(value))} UTC`;
}

export const MOVEMENT_LABELS = {
  AUTOMATIC: "Automatic",
  MANUAL: "Hand-wound",
  QUARTZ: "Quartz",
  SPRING_DRIVE: "Spring Drive",
};

export const AVAILABILITY_LABELS = {
  IN_STOCK: "In stock",
  LOW_STOCK: "Last pieces",
  ON_REQUEST: "On request",
  SOLD_OUT: "Sold out",
};

export const ORDER_STATUS_LABELS = {
  PENDING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PROCESSING: "Being prepared",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export const PAYMENT_STATUS_LABELS = {
  UNPAID: "Unpaid",
  AUTHORIZED: "Authorised",
  PAID: "Paid",
  FAILED: "Failed",
  REFUNDED: "Refunded",
};

export function formatMm(value) {
  return `${Number(value).toLocaleString("en-US", { maximumFractionDigits: 1 })} mm`;
}

export function formatWaterResistance(m) {
  return `${m.toLocaleString("en-US")} m`;
}

export function formatPowerReserve(hours) {
  if (hours == null) return "—";
  if (hours >= 168 && hours % 24 === 0) return `${hours / 24} days`;
  return `${hours} hours`;
}

export function formatFrequency(vph) {
  if (!vph) return "—";
  return `${vph.toLocaleString("en-US")} vph (${(vph / 7200).toLocaleString("en-US", { maximumFractionDigits: 1 })} Hz)`;
}

// The small word printed on procedural dials. Brand names are never printed on a dial.
export function dialCaption(product) {
  return product.appearance?.caption ?? { AUTOMATIC: "Automatic", MANUAL: "Hand-wound", QUARTZ: "Quartz", SPRING_DRIVE: "Spring Drive" }[product.movementType] ?? "";
}
