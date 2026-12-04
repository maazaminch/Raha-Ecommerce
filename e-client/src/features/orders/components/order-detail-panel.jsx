import {
  formatOrderDate,
  formatOrderPrice,
  formatOrderStatus,
  getOrderStatusClassName,
} from "@/features/orders/lib/order-formatters";

function getAddressLines(address = {}) {
  return [
    address.addressLine1,
    address.addressLine2,
    [address.city, address.stateProvince, address.postalCode]
      .filter(Boolean)
      .join(", "),
    address.country,
  ].filter(Boolean);
}

export default function OrderDetailPanel({ order, showCustomer = false }) {
  const addressLines = getAddressLines(order.shippingAddress);
  const payment = order.payments?.[0];

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-zinc-500">Order placed</p>
            <p className="mt-1 text-sm font-medium">
              {formatOrderDate(order.createdAt)}
            </p>
            <p className="mt-2 break-all font-mono text-xs text-zinc-500">
              {order.id}
            </p>
          </div>
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getOrderStatusClassName(
              order.status
            )}`}
          >
            {formatOrderStatus(order.status)}
          </span>
        </div>

        <dl className="mt-5 grid gap-5 border-t border-zinc-100 pt-5 sm:grid-cols-2">
          {showCustomer && (
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Customer
              </dt>
              <dd className="mt-2 space-y-1 text-sm">
                <p className="font-medium">{order.customerName}</p>
                <p>{order.customerEmail}</p>
                <p>{order.customerContact}</p>
              </dd>
            </div>
          )}
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Delivery address
            </dt>
            <dd className="mt-2 space-y-1 text-sm">
              {addressLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Payment
            </dt>
            <dd className="mt-2 text-sm">
              Cash on delivery · {formatOrderStatus(payment?.status ?? "pending")}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
        <h2 className="font-semibold">Items</h2>
        <ul className="mt-3 divide-y divide-zinc-100">
          {(order.items ?? []).map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap justify-between gap-2 py-3 text-sm"
            >
              <div>
                <p className="font-medium">{item.productName}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  SKU: {item.variantSku ?? "Unavailable"} · Quantity:{" "}
                  {item.quantity}
                </p>
              </div>
              <p>{formatOrderPrice(Number(item.unitPrice) * item.quantity)}</p>
            </li>
          ))}
        </ul>

        <dl className="ml-auto mt-4 max-w-xs space-y-2 border-t border-zinc-100 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-zinc-600">Subtotal</dt>
            <dd>{formatOrderPrice(order.subtotalAmount)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-600">Delivery</dt>
            <dd>{formatOrderPrice(order.shippingAmount)}</dd>
          </div>
          <div className="flex justify-between border-t border-zinc-100 pt-3 font-semibold">
            <dt>Total</dt>
            <dd>{formatOrderPrice(order.totalAmount)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
