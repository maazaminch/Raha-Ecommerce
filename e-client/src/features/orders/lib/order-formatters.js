export function formatOrderPrice(amount) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function formatOrderDate(value) {
  return new Date(value).toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function getOrderStatusClassName(status) {
  if (status === "delivered" || status === "paid") {
    return "bg-emerald-50 text-emerald-700";
  }
  if (status === "cancelled") {
    return "bg-zinc-100 text-zinc-600";
  }
  return "bg-amber-50 text-amber-800";
}

export function formatOrderStatus(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
