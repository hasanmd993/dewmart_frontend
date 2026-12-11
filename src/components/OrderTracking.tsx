"use client";

import { findOrder, loadOrders, type StoredOrder } from "@/lib/orders";
import { FALLBACK_MEN_IMAGE, resolveMediaUrl, trackOrderApi } from "@/lib/api";
import {
  AlertTriangle,
  BadgeCheck,
  Check,
  ClipboardCheck,
  Home,
  Loader2,
  MapPin,
  PackageCheck,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";

const HOUR = 3600_000;
const DAY = 24 * HOUR;

const steps = [
  {
    key: "pending",
    label: "Order Placed",
    desc: "We have received your order",
    at: 0,
    Icon: ClipboardCheck,
  },
  {
    key: "confirmed",
    label: "Order Confirmed",
    desc: "Order verified by our team",
    at: 5 * 60_000,
    Icon: BadgeCheck,
  },
  {
    key: "processing",
    label: "Packed & Ready",
    desc: "Packed in Dew Mart BD packaging",
    at: 4 * HOUR,
    Icon: PackageCheck,
  },
  {
    key: "shipped",
    label: "Shipped — In Transit",
    desc: "Courier has picked up your package",
    at: 12 * HOUR,
    Icon: Truck,
  },
  {
    key: "out_for_delivery",
    label: "Out for Delivery",
    desc: "Rider is on the way to you",
    at: 36 * HOUR,
    Icon: MapPin,
  },
  {
    key: "delivered",
    label: "Delivered",
    desc: "Package handed to customer",
    at: 60 * HOUR,
    Icon: Home,
  },
];

const paymentLabels: Record<string, string> = {
  cod: "Cash on Delivery",
  bkash: "bKash",
  nagad: "Nagad",
};

export type TrackedOrderViewModel = {
  id: string;
  isLive: boolean;
  status: string;
  currentStepIndex: number;
  placedAt: number;
  shippedAt?: number | null;
  deliveredAt?: number | null;
  courierProvider?: string | null;
  courierTrackingCode?: string | null;
  paymentMethod: string;
  paymentStatus: string;
  wallet?: string;
  trx?: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  customer: {
    name: string;
    phone: string;
    address: string;
    city: string;
    area?: string;
    postcode?: string;
    delivery?: string;
  };
  items: Array<{
    id: string;
    name: string;
    price: number;
    color?: string;
    src: string;
    size?: string;
    qty: number;
  }>;
};

const formatDateTime = (ts: number) =>
  new Date(ts).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const formatDate = (ts: number) =>
  new Date(ts).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function getStepIndexForStatus(status: string): number {
  switch (status?.toLowerCase()) {
    case "pending":
      return 0;
    case "confirmed":
      return 1;
    case "processing":
      return 2;
    case "shipped":
      return 3;
    case "out_for_delivery":
      return 4;
    case "delivered":
    case "completed":
      return 5;
    case "cancelled":
    case "failed":
    case "returned":
      return -1;
    default:
      return 0;
  }
}

function calculateSimulatedStep(placedAt: number, now: number) {
  const elapsed = Math.max(0, now - placedAt);
  let index = 0;
  steps.forEach((step, i) => {
    if (elapsed >= step.at) index = i;
  });
  return index;
}

function mapStoredToViewModel(stored: StoredOrder, now: number): TrackedOrderViewModel {
  return {
    id: stored.id,
    isLive: false,
    status: "simulated",
    currentStepIndex: calculateSimulatedStep(stored.placedAt, now),
    placedAt: stored.placedAt,
    paymentMethod: stored.payment,
    paymentStatus: stored.payment === "cod" ? "unpaid" : "paid",
    wallet: stored.wallet,
    trx: stored.trx,
    subtotal: stored.total,
    shippingCost: 0,
    discount: 0,
    total: stored.total,
    customer: {
      name: stored.customer.name,
      phone: stored.customer.phone,
      address: stored.customer.address,
      city: stored.customer.city,
      area: stored.customer.area,
      postcode: stored.customer.postcode,
      delivery: stored.customer.delivery,
    },
    items: stored.items.map((it) => ({
      id: it.id,
      name: it.name,
      price: it.price,
      color: it.color,
      src: resolveMediaUrl(it.src) || FALLBACK_MEN_IMAGE,
      size: it.size,
      qty: it.qty,
    })),
  };
}

export default function OrderTracking() {
  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<TrackedOrderViewModel | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recent, setRecent] = useState<StoredOrder[]>([]);

  const doSearch = useCallback(async (targetId: string, targetPhone: string) => {
    const cleanId = targetId.trim();
    const cleanPhone = targetPhone.trim();
    if (!cleanId) return;

    setLoading(true);
    setErrorMessage(null);
    setSearched(true);

    try {
      // 1. Try Live Laravel REST API
      const apiRes = await trackOrderApi(cleanId, cleanPhone || undefined);

      if (apiRes.success && apiRes.data) {
        const d = apiRes.data;
        const placedTs = d.created_at ? new Date(d.created_at).getTime() : Date.now();
        const shippedTs = d.shipped_at ? new Date(d.shipped_at).getTime() : null;
        const deliveredTs = d.delivered_at ? new Date(d.delivered_at).getTime() : null;

        const liveOrder: TrackedOrderViewModel = {
          id: d.order_number,
          isLive: true,
          status: d.status,
          currentStepIndex: getStepIndexForStatus(d.status),
          placedAt: placedTs,
          shippedAt: shippedTs,
          deliveredAt: deliveredTs,
          courierProvider: d.courier_provider,
          courierTrackingCode: d.courier_tracking_code,
          paymentMethod: d.payment_method || "cod",
          paymentStatus: d.payment_status || "unpaid",
          subtotal: d.subtotal || d.total,
          shippingCost: d.shipping_cost || 0,
          discount: d.discount || 0,
          total: d.total,
          customer: {
            name: d.shipping_address?.name || "Verified Customer",
            phone: d.shipping_address?.phone || cleanPhone,
            address:
              d.shipping_address?.address_line_1 ||
              d.shipping_address?.address ||
              "Enter checkout phone number above to view delivery address",
            city: d.shipping_address?.city || "",
            area: d.shipping_address?.area || "",
            postcode: d.shipping_address?.postal_code || "",
            delivery: "home",
          },
          items: d.items.map((it, idx) => ({
            id: it.sku || `item-${idx}`,
            name: it.product_name,
            price: it.unit_price,
            src: resolveMediaUrl(it.image) || FALLBACK_MEN_IMAGE,
            qty: it.quantity,
          })),
        };

        setResult(liveOrder);
        setOrderId(liveOrder.id);
        setLoading(false);
        return;
      }

      // Security check failure (Phone doesn't match this order)
      if (apiRes.message && apiRes.message.toLowerCase().includes("phone number")) {
        setErrorMessage(
          "Phone number does not match this order record. Please check the phone number used at checkout."
        );
        setResult(null);
        setLoading(false);
        return;
      }
    } catch {
      // Fall through to local storage
    }

    // 2. Check this device's locally saved orders
    const local = findOrder(cleanId, cleanPhone);
    if (local) {
      setResult(mapStoredToViewModel(local, Date.now()));
      setOrderId(local.id);
    } else {
      setResult(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setRecent(loadOrders());
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const urlId = params.get("id") || params.get("order_id");
        const urlPhone = params.get("phone");
        if (urlId) {
          setOrderId(urlId);
          if (urlPhone) setPhone(urlPhone);
          void doSearch(urlId, urlPhone || "");
        }
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [doSearch]);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    doSearch(orderId, phone);
  };

  const searchOrder = (order: StoredOrder) => {
    setOrderId(order.id);
    setPhone(order.customer.phone);
    doSearch(order.id, order.customer.phone);
  };

  const canSearch = orderId.trim().length > 0;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-zinc-500">
        <Link href="/" className="transition-colors hover:text-[#0d9488]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-zinc-800">Order Tracking</span>
      </nav>

      {/* Search Card */}
      <form
        onSubmit={handleSearch}
        className="mt-5 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
          <div>
            <label
              htmlFor="order-id"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Order ID / Tracking Number *
            </label>
            <input
              id="order-id"
              required
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="e.g. ORD-20261010-ABCD or LOOM-..."
              className="mt-1.5 h-11 w-full rounded-lg border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/10 uppercase"
            />
          </div>
          <div>
            <label
              htmlFor="order-phone"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700 flex items-center justify-between"
            >
              <span>Phone Number</span>
              <span className="text-[11px] font-normal text-zinc-400">Optional / Verification</span>
            </label>
            <input
              id="order-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="mt-1.5 h-11 w-full rounded-lg border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/10"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={!canSearch || loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0d9488] px-6 text-sm font-bold tracking-wide text-white shadow-md shadow-[#0d9488]/25 transition-all hover:bg-[#1660b8] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  SEARCHING...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  TRACK ORDER
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4">
          <span className="text-xs text-zinc-400 font-medium mr-1">Quick pick:</span>
          {recent.map((order) => (
            <button
              key={order.id}
              type="button"
              onClick={() => searchOrder(order)}
              className="rounded-full border border-[#0d9488]/30 bg-[#0d9488]/5 px-3 py-1.5 text-xs font-semibold text-[#0d9488] transition-colors hover:bg-[#0d9488] hover:text-white"
            >
              {order.id} · {formatDate(order.placedAt)}
            </button>
          ))}
        </div>
      </form>

      {/* Error Message */}
      {errorMessage && (
        <div className="mt-5 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <b className="font-bold">Verification Notice:</b> {errorMessage}
          </div>
        </div>
      )}

      {/* Not found */}
      {searched && !loading && !result && !errorMessage && (
        <div className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
          <b className="font-bold">Order not found.</b> Please check that your Order ID is correct.
          The ID is located on your confirmation screen or invoice — example:{" "}
          <span className="font-mono font-bold">ORD-20261010-XXXX</span> or{" "}
          <span className="font-mono font-bold">LOOM-XXXXXX</span>. If you need assistance, please call us at{" "}
          <a href="tel:01712345678" className="font-semibold underline">
            01712-345678
          </a>.
        </div>
      )}

      {/* Result Display */}
      {result && (
        (() => {
          const current = result.currentStepIndex;
          const isCancelled = current === -1 || result.status === "cancelled";
          const inDhaka = /dhaka/i.test(`${result.customer.city} ${result.customer.address}`);
          const minDays = inDhaka ? 2 : 4;
          const maxDays = inDhaka ? 4 : 6;
          const etaFrom = result.placedAt + minDays * DAY;
          const etaTo = result.placedAt + maxDays * DAY;
          const delivered = current === steps.length - 1;

          return (
            <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
              {/* Timeline Column */}
              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                        Order
                      </p>
                      {result.isLive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Live Database Status
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                          Stored Record
                        </span>
                      )}
                    </div>
                    <p className="text-xl font-extrabold tracking-tight text-zinc-900 mt-0.5">
                      {result.id}
                    </p>
                  </div>
                  <div className="text-right">
                    {isCancelled ? (
                      <span className="inline-flex rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
                        Cancelled
                      </span>
                    ) : (
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                          delivered
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-blue-100 text-[#0d9488]"
                        }`}
                      >
                        {steps[current]?.label || "Order Placed"}
                      </span>
                    )}
                    <p className="mt-1 text-xs text-zinc-500">
                      Placed on {formatDateTime(result.placedAt)}
                    </p>
                  </div>
                </div>

                {/* Cancelled Banner */}
                {isCancelled && (
                  <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 flex items-start gap-3">
                    <XCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">This order has been cancelled.</p>
                      <p className="text-xs text-rose-700 mt-0.5">
                        If you have any questions or would like to reactivate this order, please contact our support team.
                      </p>
                    </div>
                  </div>
                )}

                {/* Courier Dispatch Card */}
                {result.courierProvider && (
                  <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <Truck className="h-5 w-5 text-[#0d9488]" />
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                            Dispatched via {result.courierProvider}
                          </p>
                          {result.courierTrackingCode && (
                            <p className="text-xs text-indigo-700 mt-0.5 font-mono">
                              Consignment ID: <b className="font-bold">{result.courierTrackingCode}</b>
                            </p>
                          )}
                        </div>
                      </div>
                      {result.courierTrackingCode && (
                        <span className="text-xs font-bold text-[#0d9488] bg-white px-2.5 py-1 rounded-lg border border-indigo-200 inline-flex items-center gap-1 shadow-xs">
                          In Transit
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Estimated Delivery */}
                {!delivered && !isCancelled && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-zinc-50 px-4 py-3 text-sm text-zinc-600">
                    <MapPin className="h-4 w-4 text-[#0d9488]" />
                    Estimated delivery:{" "}
                    <b className="font-bold text-zinc-900">
                      {formatDate(etaFrom)} – {formatDate(etaTo)}
                    </b>
                    <span className="text-zinc-400">
                      ({inDhaka ? "Inside Dhaka" : "Outside Dhaka"})
                    </span>
                  </div>
                )}

                {/* Timeline Stepper */}
                {!isCancelled && (
                  <ol className="mt-6">
                    {steps.map((step, index) => {
                      const done = index < current;
                      const active = index === current;
                      const reachable = done || active;
                      const { Icon } = step;

                      return (
                        <li key={step.label} className="relative flex gap-4 pb-7 last:pb-0">
                          {index < steps.length - 1 && (
                            <span
                              aria-hidden
                              className="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-0.5 bg-zinc-200"
                            >
                              <span
                                className={`block w-full bg-[#0d9488] transition-all duration-500 ${
                                  done ? "h-full" : "h-0"
                                }`}
                              />
                            </span>
                          )}

                          <span
                            className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                              active
                                ? "border-[#0d9488] bg-[#0d9488] text-white ring-4 ring-[#0d9488]/15"
                                : done
                                  ? "border-[#0d9488] bg-[#0d9488] text-white"
                                  : "border-zinc-200 bg-white text-zinc-300"
                            }`}
                          >
                            {done ? <Check className="h-5 w-5 stroke-[3]" /> : <Icon className="h-5 w-5" />}
                          </span>

                          <div className="min-w-0 pt-1">
                            <p
                              className={`text-sm font-bold ${
                                reachable ? "text-zinc-900" : "text-zinc-400"
                              }`}
                            >
                              {step.label}
                            </p>
                            <p
                              className={`mt-0.5 text-xs ${
                                reachable ? "text-zinc-500" : "text-zinc-400"
                              }`}
                            >
                              {step.desc}
                            </p>
                            {done && (
                              <p className="mt-1 text-[11px] font-medium text-emerald-600">
                                Completed
                              </p>
                            )}
                            {active && !delivered && (
                              <p className="mt-1 text-[11px] font-semibold text-[#0d9488]">
                                Current Stage
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>

              {/* Order Summary Column */}
              <div className="space-y-5">
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">
                    Order Summary
                  </h2>

                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">Payment Method</span>
                      <b className="text-zinc-900">
                        {paymentLabels[result.paymentMethod.toLowerCase()] || result.paymentMethod}
                      </b>
                    </div>
                    {result.wallet && (
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">Wallet Number</span>
                        <b className="text-zinc-900 font-mono">{result.wallet}</b>
                      </div>
                    )}
                    {result.trx && (
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">Transaction ID</span>
                        <b className="text-zinc-900 font-mono">{result.trx}</b>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">Payment Status</span>
                      <b
                        className={
                          result.paymentStatus.toLowerCase() === "paid"
                            ? "text-emerald-600"
                            : "text-amber-600"
                        }
                      >
                        {result.paymentStatus.toUpperCase()}
                      </b>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">Subtotal</span>
                      <span className="text-zinc-800">৳ {result.subtotal.toLocaleString()}</span>
                    </div>
                    {result.shippingCost > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">Shipping</span>
                        <span className="text-zinc-800">৳ {result.shippingCost.toLocaleString()}</span>
                      </div>
                    )}
                    {result.discount > 0 && (
                      <div className="flex items-center justify-between text-emerald-600">
                        <span>Discount</span>
                        <span>- ৳ {result.discount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-zinc-100 pt-3">
                      <span className="text-zinc-900 font-bold">Total Amount</span>
                      <b className="text-base text-zinc-900 font-extrabold">
                        ৳ {result.total.toLocaleString()}
                      </b>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-zinc-50 p-3.5 text-xs leading-relaxed text-zinc-600">
                    <b className="font-bold text-zinc-800">
                      {result.customer.name}
                    </b>
                    <br />
                    {result.customer.address}
                    {result.customer.area && `, ${result.customer.area}`}
                    {result.customer.city && `, ${result.customer.city}`}
                    {result.customer.postcode && ` - ${result.customer.postcode}`}
                    <br />
                    📞 {result.customer.phone}
                  </div>
                </div>

                {/* Items Card */}
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">
                    Items ({result.items.length})
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {result.items.map((item, idx) => (
                      <li key={`${item.id}-${idx}`} className="flex gap-3">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                          <Image
                            src={item.src}
                            alt={item.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-xs font-medium leading-snug text-zinc-700">
                            {item.name}
                          </p>
                          <p className="mt-1 text-[11px] text-zinc-500">
                            {item.size ? `Size: ${item.size} · ` : ""}Qty: {item.qty}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-zinc-900">
                          ৳ {(item.price * item.qty).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })()
      )}
    </div>
  );
}
