"use client";

import { saveOrder } from "@/lib/orders";
import {
  BKASH_LOGO,
  FALLBACK_PRODUCT_IMAGE,
  NAGAD_LOGO,
  fetchCustomerProfileApi,
  placeOrderApi,
  resolveMediaUrl,
  validateCouponApi,
} from "@/lib/api";
import { useCart, type CartItem } from "@/providers/CartProvider";
import { useSettings } from "@/providers/SettingsProvider";
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Home,
  Loader2,
  Lock,
  Minus,
  Plus,
  Printer,
  Smartphone,
  Trash2,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-800 outline-none transition-all placeholder:text-zinc-400 focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/10";

const labelClass = "block text-sm font-bold text-zinc-800";

const districts = [
  "Dhaka",
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapainawabganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokati",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

const policyNotes = [
  "ঢাকা সিটির ভিতরে ডেলিভারি ৩–৫ কর্মদিবস এবং ঢাকা সিটির বাইরে ৫–৭ কর্মদিবস।",
  "১,০০০ টাকার উপরে অর্ডারে ফ্রী ডেলিভারি; নিচে স্ট্যান্ডার্ড ডেলিভারি চার্জ ১০০ টাকা।",
  "ডেলিভারিম্যানের সামনে প্রোডাক্ট চেক করে নিন। ৭ দিনের মধ্যে সহজ রিটার্ন সুবিধা প্রযোজ্য।",
  "পেমেন্ট মাধ্যম: bKash, Nagad এবং Cash on Delivery (COD)।",
];

const bnDigits = (value: number) =>
  String(value).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

type InvoiceData = {
  items: CartItem[];
  billedSubtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  date: string;
  customer: {
    name: string;
    phone: string;
    address: string;
    city: string;
    area: string;
    postcode: string;
    delivery: string;
  };
};

const paymentOptions = [
  {
    id: "cod",
    label: "Cash on Delivery",
    note: "Pay when you receive the order",
    icon: Home,
  },
  {
    id: "bkash",
    label: "bKash",
    note: "Pay securely via bKash",
    icon: Smartphone,
  },
  {
    id: "nagad",
    label: "Nagad",
    note: "Pay securely via Nagad",
    icon: Banknote,
  },
];

function StepTitle({ n, title, sub }: { n: number; title: string; sub: string }) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d9488] text-sm font-extrabold text-white shadow-sm">
        {n}
      </span>
      <div>
        <h2 className="text-base font-extrabold tracking-tight text-zinc-900">{title}</h2>
        <p className="text-xs font-medium text-zinc-500">{sub}</p>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const { items, subtotal, count, setQty, removeItem, clear } = useCart();
  const { settings } = useSettings();
  const [placed, setPlaced] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [formValid, setFormValid] = useState(false);
  const [payment, setPayment] = useState("cod");
  const [walletNumber, setWalletNumber] = useState("");
  const [trxId, setTrxId] = useState("");
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
    free_shipping: boolean;
  } | null>(null);
  const [prefillName, setPrefillName] = useState("");
  const [prefillPhone, setPrefillPhone] = useState("");
  const [prefillAddress, setPrefillAddress] = useState("");
  const [districtDropdownOpen, setDistrictDropdownOpen] = useState(false);
  const districtBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchCustomerProfileApi().then((res) => {
      if (res?.success && res.data) {
        if (res.data.name) setPrefillName(res.data.name);
        if (res.data.phone) setPrefillPhone(res.data.phone);
        if (res.data.address) setPrefillAddress(res.data.address);
      }
    });
  }, []);

  const paymentLabel =
    paymentOptions.find((option) => option.id === payment)?.label ??
    "Cash on Delivery";

  const billedSubtotal = items.reduce(
    (sum, item) =>
      sum +
      (item.oldPrice && item.oldPrice > item.price
        ? item.oldPrice
        : item.price) *
        item.qty,
    0
  );
  const discount = billedSubtotal - subtotal;

  const [deliveryCity, setDeliveryCity] = useState("");
  const [savedAddress, setSavedAddress] = useState<{
    name?: string;
    phone?: string;
    address?: string;
    city?: string;
    area?: string;
    postcode?: string;
    delivery?: string;
  }>({});

  // Restore last-used checkout address (fills gaps left by profile prefill)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem("dewmart-checkout-address");
        if (!raw) return;
        const saved = JSON.parse(raw);
        setSavedAddress(saved);
        if (saved.name) setPrefillName((prev) => prev || saved.name);
        if (saved.phone) setPrefillPhone((prev) => prev || saved.phone);
        if (saved.address) setPrefillAddress((prev) => prev || saved.address);
        if (saved.city) setDeliveryCity((prev) => prev || saved.city);
      } catch {
        // corrupted storage — ignore
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const normalizedCity = deliveryCity.trim().toLowerCase();
  const freeThreshold = Number(settings.free_shipping_threshold ?? 1000);
  const defaultShippingFee = Number(settings.default_shipping_fee ?? 100);
  const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0;
  const insideDhakaFee = 60;
  const outsideDhakaFee = 120;
  const isInsideDhaka = normalizedCity === "dhaka";
  const cityShippingFee =
    normalizedCity === ""
      ? defaultShippingFee
      : isInsideDhaka
        ? insideDhakaFee
        : outsideDhakaFee;
  const deliveryCharge =
    appliedCoupon?.free_shipping || subtotal >= freeThreshold
      ? 0
      : cityShippingFee;
  const grandTotal = Math.max(0, subtotal - couponDiscount + deliveryCharge);
  const deliveryHint =
    appliedCoupon?.free_shipping
      ? `Free delivery unlocked with coupon ${appliedCoupon.code}`
      : subtotal >= freeThreshold
        ? `Free delivery unlocked on ৳${freeThreshold.toLocaleString()}+ orders`
        : normalizedCity === ""
          ? `Inside Dhaka ৳${insideDhakaFee} / Outside Dhaka ৳${outsideDhakaFee} (free on ৳${freeThreshold.toLocaleString()}+)`
          : isInsideDhaka
            ? `Inside Dhaka delivery: ৳${insideDhakaFee}`
            : `Outside Dhaka delivery: ৳${outsideDhakaFee}`;

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setApplyingCoupon(true);
    setCouponError(null);
    const res = await validateCouponApi(code, subtotal);
    setApplyingCoupon(false);
    if (res.success && res.data) {
      setAppliedCoupon({
        code: res.data.code,
        discount: res.data.discount,
        free_shipping: res.data.free_shipping,
      });
    } else {
      setAppliedCoupon(null);
      setCouponError(res.message || "Invalid or expired coupon code.");
    }
  };

  const handlePlaceOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (items.length === 0 || isPlacing) return;
    setCheckoutError(null);
    const data = new FormData(e.currentTarget);
    const wallet = String(data.get("wallet") ?? "");
    const trx = String(data.get("trxid") ?? "");
    setWalletNumber(wallet);
    setTrxId(trx);

    const customer = {
      name: String(data.get("name") ?? ""),
      phone: String(data.get("phone") ?? ""),
      address: String(data.get("address") ?? ""),
      city: String(data.get("city") ?? ""),
      area: String(data.get("area") ?? ""),
      postcode: String(data.get("postcode") ?? ""),
      delivery: String(data.get("delivery") ?? "home"),
    };

    setIsPlacing(true);
    let confirmedOrderId = "";

    try {
      const apiPayload = {
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        address_line_1: customer.address,
        city: customer.city,
        area: customer.area,
        postal_code: customer.postcode,
        payment_method: payment,
        sender_number: wallet || undefined,
        trx: trx || undefined,
        coupon_code: appliedCoupon?.code || undefined,
        items: items.map((it) => ({
          id: it.id,
          variant_id: it.variantId || undefined,
          name: it.name,
          qty: it.qty,
        })),
      };

      const res = await placeOrderApi(apiPayload);
      if (!res.success || !res.data?.order_number) {
        const firstFieldErr = res.errors
          ? Object.values(res.errors).flat()[0]
          : undefined;
        setCheckoutError(
          firstFieldErr || res.message || "Could not place order. Please verify your details and try again."
        );
        return;
      }
      confirmedOrderId = res.data.order_number;
    } catch {
      setCheckoutError("Network error while placing order. Please try again.");
      return;
    } finally {
      setIsPlacing(false);
    }

    setOrderId(confirmedOrderId);
    setInvoice({
      items,
      billedSubtotal,
      discount: discount + couponDiscount,
      deliveryCharge,
      total: grandTotal,
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      customer,
    });
    saveOrder({
      id: confirmedOrderId,
      placedAt: Date.now(),
      payment,
      wallet: wallet || undefined,
      trx: trx || undefined,
      total: grandTotal,
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        oldPrice: item.oldPrice,
        color: item.color,
        src: item.src,
        size: item.size,
        qty: item.qty,
      })),
      customer,
    });
    try {
      localStorage.setItem("dewmart-checkout-address", JSON.stringify(customer));
    } catch {
      // storage blocked/full — order already placed, memory is best-effort
    }
    setPlaced(true);
    clear();
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const downloadInvoice = async () => {
    if (!invoice || !orderId) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    const L = 48;
    const R = W - 48;
    let y = 60;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(18, 80, 155);
    doc.text("Dew Mart BD", L, y);
    const logoWidth = doc.getTextWidth("Dew Mart BD");
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text("AUTHENTIC BEAUTY & SKINCARE", L + logoWidth + 6, y);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(30, 30, 30);
    doc.text("INVOICE", R, y, { align: "right" });

    y += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(90, 90, 90);
    doc.text("House 42, Road 11, Banani, Dhaka 1213", L, y);
    doc.text(`Invoice: ${orderId}`, R, y, { align: "right" });
    y += 12;
    doc.text("support@dewmartbd.com | 01712-345678", L, y);
    doc.text(`Date: ${invoice.date}`, R, y, { align: "right" });

    y += 16;
    doc.setDrawColor(210, 210, 210);
    doc.line(L, y, R, y);
    y += 20;

    const rightCol = L + 300;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 30);
    doc.text("Bill To", L, y);
    doc.text("Payment Details", rightCol, y);
    y += 16;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(70, 70, 70);

    const c = invoice.customer;
    const billLines = [
      c.name,
      c.phone,
      c.address,
      `${c.city}${c.area ? `, ${c.area}` : ""}${c.postcode ? ` - ${c.postcode}` : ""}`,
      `Delivery: ${c.delivery === "office" ? "Office" : "Home"}`,
    ];
    let billY = y;
    for (const line of billLines) {
      doc.text(line, L, billY);
      billY += 13;
    }

    const payLines = [
      `Method: ${paymentLabel}`,
      payment !== "cod" && walletNumber ? `Wallet: ${walletNumber}` : null,
      payment !== "cod" && trxId ? `TrxID: ${trxId}` : null,
      payment === "cod" ? "Status: Pay on Delivery" : "Status: Paid",
    ].filter(Boolean) as string[];
    let payY = y;
    for (const line of payLines) {
      doc.text(line, rightCol, payY);
      payY += 13;
    }
    y = Math.max(billY, payY) + 10;

    doc.setFillColor(18, 80, 155);
    doc.rect(L, y, R - L, 22, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("SN", L + 6, y + 14);
    doc.text("Description", L + 34, y + 14);
    doc.text("Qty", L + 330, y + 14);
    doc.text("Unit Price", L + 380, y + 14);
    doc.text("Amount", R - 6, y + 14, { align: "right" });
    y += 22;

    invoice.items.forEach((item, index) => {
      const nameLines = doc.splitTextToSize(item.name, 270) as string[];
      const descLines = [...nameLines, `Size: ${item.size}`];
      const rowH = descLines.length * 11 + 9;
      if (index % 2 === 1) {
        doc.setFillColor(245, 246, 248);
        doc.rect(L, y, R - L, rowH, "F");
      }
      doc.setTextColor(40, 40, 40);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text(String(index + 1), L + 6, y + 14);
      doc.text(descLines, L + 34, y + 14);
      doc.text(String(item.qty), L + 330, y + 14);
      doc.text(item.price.toFixed(2), L + 380, y + 14);
      doc.text((item.price * item.qty).toFixed(2), R - 6, y + 14, {
        align: "right",
      });
      y += rowH;
    });

    y += 8;
    doc.setDrawColor(210, 210, 210);
    doc.line(R - 230, y, R, y);
    y += 16;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(70, 70, 70);
    doc.text("Sub-Total", R - 70, y, { align: "right" });
    doc.text(invoice.billedSubtotal.toFixed(2), R, y, { align: "right" });
    y += 13;
    doc.setTextColor(200, 30, 50);
    doc.text("Discount", R - 70, y, { align: "right" });
    doc.text(`- ${invoice.discount.toFixed(2)}`, R, y, { align: "right" });
    y += 13;
    doc.setTextColor(70, 70, 70);
    doc.text("Delivery Charge", R - 70, y, { align: "right" });
    doc.text(
      invoice.deliveryCharge === 0
        ? "Free"
        : invoice.deliveryCharge.toFixed(2),
      R,
      y,
      { align: "right" }
    );
    y += 17;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(30, 30, 30);
    doc.text("Total (BDT)", R - 70, y, { align: "right" });
    doc.text(invoice.total.toFixed(2), R, y, { align: "right" });
    y += 28;

    doc.setDrawColor(210, 210, 210);
    doc.line(L, y, R, y);
    y += 16;
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text("Thank you for shopping with Dew Mart BD Ltd.", L, y);
    y += 12;
    doc.text(
      "This is a computer generated invoice and does not require a signature.",
      L,
      y
    );

    doc.save(`${orderId}-invoice.pdf`);
  };

  if (placed && invoice) {
    return (
      <div className="flex w-full flex-col items-center gap-4 bg-white px-4 py-14 text-center">
        <span className="no-print flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-10 w-10" />
        </span>
        <h1 className="no-print text-2xl font-extrabold text-zinc-900 sm:text-3xl">
          Order Placed Successfully!
        </h1>
        <p className="no-print text-sm text-zinc-600">
          Your order ID is{" "}
          <strong className="font-bold text-zinc-900">{orderId}</strong>. We
          will send a confirmation to your phone shortly.
        </p>
        <p className="no-print text-sm text-zinc-600">
          Payment method:{" "}
          <strong className="font-bold text-zinc-900">{paymentLabel}</strong>
          {payment !== "cod" && walletNumber && (
            <>
              {" — "}
              <strong className="font-bold text-zinc-900">
                {walletNumber}
              </strong>{" "}
              (TrxID:{" "}
              <strong className="font-bold text-zinc-900">{trxId}</strong>)
            </>
          )}
        </p>

        <div className="no-print mt-3 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={downloadInvoice}
            className="flex items-center gap-2 rounded-md bg-[#0d9488] px-6 py-3 text-sm font-bold tracking-wide text-white transition-opacity hover:opacity-90"
          >
            <Download className="h-4 w-4" />
            DOWNLOAD PDF
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-md border border-zinc-300 px-6 py-3 text-sm font-bold tracking-wide text-zinc-700 transition-colors hover:border-[#0d9488] hover:text-[#0d9488]"
          >
            <Printer className="h-4 w-4" />
            PRINT INVOICE
          </button>
          <Link
            href="/new-in"
            className="rounded-md bg-emerald-600 px-6 py-3 text-sm font-bold tracking-wide text-white transition-opacity hover:opacity-90"
          >
            CONTINUE SHOPPING
          </Link>
          <Link
            href={`/order-tracking?id=${encodeURIComponent(orderId)}&phone=${encodeURIComponent(invoice?.customer?.phone || "")}`}
            className="rounded-md border border-zinc-300 px-6 py-3 text-sm font-bold tracking-wide text-zinc-700 transition-colors hover:border-[#0d9488] hover:text-[#0d9488]"
          >
            TRACK ORDER
          </Link>
        </div>

        {/* Invoice */}
        <div
          id="invoice"
          className="mt-6 w-full max-w-2xl rounded-xl border border-zinc-200 bg-white p-6 text-left shadow-sm sm:p-8"
        >
          <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4">
            <div>
              <p className="text-2xl font-extrabold leading-none text-[#0d9488]">
                Dew Mart BD
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.3em] text-zinc-500">
                authentic beauty & skincare
              </p>
              <p className="mt-2 text-[11px] leading-relaxed text-zinc-500">
                House 42, Road 11, Banani, Dhaka 1213
                <br />
                support@dewmartbd.com • 01712-345678
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-black text-zinc-900">INVOICE</p>
              <p className="mt-1 text-xs text-zinc-600">
                Invoice : <b>{orderId}</b>
              </p>
              <p className="text-xs text-zinc-600">Date : {invoice.date}</p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
            <div>
              <p className="font-bold text-zinc-900">Bill To</p>
              <p className="mt-1 leading-relaxed text-zinc-600">
                {invoice.customer.name}
                <br />
                {invoice.customer.phone}
                <br />
                {invoice.customer.address}
                <br />
                {invoice.customer.city}
                {invoice.customer.area && `, ${invoice.customer.area}`}
                {invoice.customer.postcode && ` - ${invoice.customer.postcode}`}
                <br />
                Delivery :{" "}
                {invoice.customer.delivery === "office" ? "Office" : "Home"}
              </p>
            </div>
            <div>
              <p className="font-bold text-zinc-900">Payment Details</p>
              <p className="mt-1 leading-relaxed text-zinc-600">
                Method : {paymentLabel}
                <br />
                {payment !== "cod" && walletNumber && (
                  <>
                    Wallet : {walletNumber}
                    <br />
                  </>
                )}
                {payment !== "cod" && trxId && (
                  <>
                    TrxID : {trxId}
                    <br />
                  </>
                )}
                Status : {payment === "cod" ? "Pay on Delivery" : "Paid"}
              </p>
            </div>
          </div>

          <table className="mt-5 w-full text-left text-xs">
            <thead>
              <tr className="bg-[#0d9488] text-white">
                <th className="rounded-l px-2 py-2 font-bold">SN</th>
                <th className="px-2 py-2 font-bold">Description</th>
                <th className="px-2 py-2 text-center font-bold">Qty</th>
                <th className="px-2 py-2 text-right font-bold">Unit Price</th>
                <th className="rounded-r px-2 py-2 text-right font-bold">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {invoice.items.map((item, index) => (
                <tr key={item.key}>
                  <td className="px-2 py-2 text-zinc-600">{index + 1}</td>
                  <td className="px-2 py-2 text-zinc-800">
                    <span className="font-semibold">{item.name}</span>
                    <span className="block text-[11px] text-zinc-500">
                      Size : {item.size} • Color : {item.colorName ?? "-"}
                    </span>
                  </td>
                  <td className="px-2 py-2 text-center text-zinc-700">
                    {item.qty}
                  </td>
                  <td className="px-2 py-2 text-right text-zinc-700">
                    ৳ {item.price.toLocaleString()}
                  </td>
                  <td className="px-2 py-2 text-right font-semibold text-zinc-900">
                    ৳ {(item.price * item.qty).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex justify-end">
            <div className="w-64 space-y-2 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Sub-Total</span>
                <span>৳ {invoice.billedSubtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>Discount</span>
                <span>- ৳ {invoice.discount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Delivery Charge</span>
                <span
                  className={
                    invoice.deliveryCharge === 0 ? "text-emerald-600" : ""
                  }
                >
                  {invoice.deliveryCharge === 0
                    ? "Free"
                    : `৳ ${invoice.deliveryCharge.toLocaleString()}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-zinc-200 pt-2 text-sm font-black text-zinc-900">
                <span>Total</span>
                <span>৳ {invoice.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <p className="mt-6 border-t border-zinc-100 pt-3 text-[11px] italic text-zinc-500">
            Thank you for shopping with Dew Mart BD Ltd. — this is a
            computer generated invoice.
          </p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex w-full flex-col items-center justify-center gap-4 bg-white px-4 py-28 text-center">
        <h1 className="text-2xl font-extrabold text-zinc-900">
          Nothing to checkout
        </h1>
        <p className="text-sm text-zinc-500">
          Your cart is empty — add some items first.
        </p>
        <Link
          href="/new-in"
          className="mt-2 rounded-md bg-[#0d9488] px-8 py-3 text-sm font-bold tracking-wide text-white transition-opacity hover:opacity-90"
        >
          CONTINUE SHOPPING
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#f7f8fc] pb-24 lg:pb-16">
      <div className="mx-auto w-full max-w-7xl px-4 pt-5">
        <nav className="flex items-center gap-1.5 text-sm text-zinc-500">
          <Link href="/" className="transition-colors hover:text-[#0d9488]">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/cart" className="transition-colors hover:text-[#0d9488]">Cart</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-zinc-800">Checkout</span>
        </nav>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-zinc-900 sm:text-3xl">
          Checkout
        </h1>
      </div>
      <div className="mx-auto grid w-full max-w-7xl items-start gap-5 px-4 pt-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Left column */}
        <div className="min-w-0 space-y-5">
          {/* Shipping Address */}
          <form
            id="checkout-form"
            onChange={(e) => setFormValid(e.currentTarget.checkValidity())}
            onSubmit={handlePlaceOrder}
            className="space-y-5"
          >
            {/* Step 1: Contact & delivery */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
              <StepTitle n={1} title="Contact & delivery" sub="Where should we send your order?" />

            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
              <label className={labelClass}>
                Recipient Name <span className="text-red-500">*</span>
                <input
                  required
                  type="text"
                  name="name"
                  defaultValue={prefillName || savedAddress.name}
                  key={`name-${prefillName}-${savedAddress.name ?? ""}`}
                  placeholder="Full Name"
                  className={fieldClass}
                />
              </label>
              <label className={labelClass}>
                Contact Number <span className="text-red-500">*</span>
                <input
                  required
                  type="tel"
                  name="phone"
                  defaultValue={prefillPhone || savedAddress.phone}
                  key={`phone-${prefillPhone}-${savedAddress.phone ?? ""}`}
                  placeholder="Mobile Number"
                  pattern="[0-9+\- ]{6,}"
                  className={fieldClass}
                />
              </label>

              <label className={labelClass}>
                Country
                <select name="country" defaultValue="Bangladesh" className={fieldClass}>
                  <option>Bangladesh</option>
                </select>
              </label>
              <div ref={districtBoxRef} className="relative">
                <label className={labelClass}>
                  District/City <span className="text-red-500">*</span>
                  <div className="relative">
                    <input
                      required
                      type="text"
                      name="city"
                      autoComplete="off"
                      placeholder="Search or Select District/City Name"
                      value={deliveryCity}
                      onFocus={() => setDistrictDropdownOpen(true)}
                      onClick={() => setDistrictDropdownOpen(true)}
                      onBlur={() => setTimeout(() => setDistrictDropdownOpen(false), 150)}
                      onChange={(event) => {
                        setDeliveryCity(event.target.value);
                        setDistrictDropdownOpen(true);
                      }}
                      className={`${fieldClass} pr-9`}
                    />
                    <ChevronDown
                      className={`pointer-events-none absolute right-3 top-1/2 mt-0.5 h-4 w-4 -translate-y-1/2 text-zinc-400 transition-transform ${
                        districtDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </label>

                {districtDropdownOpen && (
                  <ul className="absolute left-0 right-0 top-full z-40 mt-1 max-h-56 overflow-y-auto rounded-xl border border-zinc-200 bg-white py-1 shadow-xl">
                    {(settings.delivery_districts && settings.delivery_districts.length > 0
                      ? settings.delivery_districts
                      : districts
                    )
                      .filter((d) =>
                        !deliveryCity.trim() ||
                        d.toLowerCase().includes(deliveryCity.trim().toLowerCase())
                      )
                      .map((district) => (
                        <li key={district}>
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setDeliveryCity(district);
                              setDistrictDropdownOpen(false);
                            }}
                            className={`w-full px-3.5 py-2 text-left text-sm transition-colors hover:bg-[#f0fdfa] hover:text-[#0d9488] cursor-pointer ${
                              deliveryCity === district
                                ? "bg-[#f0fdfa] font-bold text-[#0d9488]"
                                : "text-zinc-700"
                            }`}
                          >
                            {district}
                          </button>
                        </li>
                      ))}
                  </ul>
                )}
              </div>

              <label className={labelClass}>
                Area/Thana/Upazila <span className="text-red-500">*</span>
                <input
                  required
                  type="text"
                  name="area"
                  defaultValue={savedAddress.area}
                  key={`area-${savedAddress.area ?? ""}`}
                  placeholder="Area/Thana/Upazila"
                  className={fieldClass}
                />
              </label>
              <label className={labelClass}>
                Post Code
                <input
                  type="text"
                  name="postcode"
                  inputMode="numeric"
                  defaultValue={savedAddress.postcode}
                  key={`postcode-${savedAddress.postcode ?? ""}`}
                  placeholder="Post Code"
                  className={fieldClass}
                />
              </label>

              <label className={`sm:col-span-2 ${labelClass}`}>
                Address <span className="text-red-500">*</span>
                <textarea
                  required
                  name="address"
                  rows={3}
                  defaultValue={prefillAddress || savedAddress.address}
                  key={`addr-${prefillAddress}-${savedAddress.address ?? ""}`}
                  placeholder="House / Building / Street"
                  className={`${fieldClass} resize-y`}
                />
              </label>
            </div>

            <fieldset key={`delivery-${savedAddress.delivery ?? "home"}`} className="mt-5">
              <legend className="text-sm font-bold text-zinc-800">
                Delivery to <span className="text-red-500">*</span>
              </legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {[
                  { value: "home", label: "Home" },
                  { value: "office", label: "Office" },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="cursor-pointer rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-bold text-zinc-700 transition-all has-[:checked]:border-[#0d9488] has-[:checked]:bg-[#0d9488] has-[:checked]:text-white"
                  >
                    <input
                      type="radio"
                      name="delivery"
                      value={opt.value}
                      defaultChecked={
                        opt.value === (savedAddress.delivery === "office" ? "office" : "home")
                      }
                      required
                      className="sr-only"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Hidden submit — enables Enter-to-submit */}
            <button
              type="submit"
              tabIndex={-1}
              aria-hidden
              className="sr-only"
            >
              Submit
            </button>
            </div>

            {/* Step 2: Payment method */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
              <StepTitle n={2} title="Payment method" sub="Choose how you'd like to pay" />

            <div className="grid gap-3 sm:grid-cols-3">
                            {paymentOptions.map((option) => {
                const Icon = option.icon;
                const active = payment === option.id;
                return (
                  <label
                    key={option.id}
                    className={`relative cursor-pointer rounded-2xl border p-4 transition-all ${
                      active
                        ? "border-[#0d9488] bg-[#0d9488]/5 ring-4 ring-[#0d9488]/10"
                        : "border-zinc-200 hover:border-zinc-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={option.id}
                      checked={active}
                      onChange={() => {
                        setPayment(option.id);
                        // re-check after wallet fields mount/unmount
                        requestAnimationFrame(() => {
                          const form = document.getElementById(
                            "checkout-form"
                          ) as HTMLFormElement | null;
                          if (form) setFormValid(form.checkValidity());
                        });
                      }}
                      className="sr-only"
                    />
                    <span
                      className={`absolute right-3 top-3 h-4 w-4 rounded-full border-2 ${
                        active
                          ? "border-[#0d9488] bg-[#0d9488] shadow-[inset_0_0_0_2.5px_white]"
                          : "border-zinc-300"
                      }`}
                    />
                    {option.id === "bkash" ? (
                      <Image
                        src={BKASH_LOGO}
                        alt="bKash"
                        width={52}
                        height={28}
                        className="h-7 w-auto object-contain"
                      />
                    ) : option.id === "nagad" ? (
                      <Image
                        src={NAGAD_LOGO}
                        alt="Nagad"
                        width={52}
                        height={28}
                        className="h-7 w-auto rounded object-contain"
                      />
                    ) : (
                      <Icon className="h-7 w-7 text-[#0d9488]" />
                    )}
                    <span className="mt-2.5 block text-sm font-extrabold text-zinc-900">
                      {option.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-zinc-500">
                      {option.note}
                    </span>
                  </label>
                );
              })}
            </div>

            {payment !== "cod" && (
              <div className="mt-4 space-y-3 rounded-2xl border border-dashed border-[#0d9488]/40 bg-[#0d9488]/5 p-4">
                <p className="text-sm leading-relaxed text-zinc-700">
                  Send <b>৳ {subtotal.toLocaleString()}</b> from your{" "}
                  <b>{paymentLabel}</b> wallet to{" "}
                  <b className="text-[#0d9488]">
                    {(payment === "bkash" ? settings.bkash_number : settings.nagad_number) ||
                      settings.contact_phone ||
                      "01700-000000"}
                  </b>, then enter
                  your number and Transaction ID below.
                </p>
                <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                  <label className={labelClass}>
                    {paymentLabel} Number{" "}
                    <span className="text-red-500">*</span>
                    <input
                      required
                      type="tel"
                      name="wallet"
                      placeholder="01XXXXXXXXX"
                      pattern="01[0-9]{9}"
                      className={fieldClass}
                    />
                  </label>
                  <label className={labelClass}>
                    Transaction ID (TrxID){" "}
                    <span className="text-red-500">*</span>
                    <input
                      required
                      type="text"
                      name="trxid"
                      placeholder="e.g. 9H8B7C6D5E"
                      minLength={6}
                      autoCapitalize="characters"
                      className={fieldClass}
                    />
                  </label>
                </div>
              </div>
            )}
            </div>
          </form>

                    {/* Your items */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
            <StepTitle n={3} title="Your items" sub="Review quantities before placing the order" />
            <ul className="divide-y divide-zinc-100">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3.5 py-3.5 first:pt-0 last:pb-0">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-zinc-50">
                    <Image
                      src={resolveMediaUrl(item.src) || FALLBACK_PRODUCT_IMAGE}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-bold leading-snug text-zinc-900">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {item.colorName ? `${item.colorName} · ` : ""}Size: {item.size}
                    </p>
                    <p className="mt-1 text-sm">
                      <b className="text-[#0d9488]">৳ {item.price.toLocaleString()}</b>
                      {item.oldPrice && item.oldPrice > item.price && (
                        <span className="ml-2 text-xs text-zinc-400 line-through">
                          ৳ {item.oldPrice.toLocaleString()}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end justify-between">
                    <span className="text-sm font-extrabold text-zinc-900">
                      ৳ {(item.price * item.qty).toLocaleString()}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 rounded-full border border-zinc-300 px-1.5 py-0.5">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => setQty(item.key, item.qty - 1)}
                          disabled={item.qty <= 1}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[#0d9488] transition-colors hover:bg-[#0d9488]/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-5 text-center text-sm font-bold">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => setQty(item.key, item.qty + 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[#0d9488] transition-colors hover:bg-[#0d9488]/10"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeItem(item.key)}
                        className="text-red-500 transition-colors hover:text-red-700"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

{/* Policy Notes */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 text-[13px] leading-relaxed text-zinc-600 shadow-sm sm:p-6">
            <p className="font-bold text-zinc-900">সম্মানিত গ্রাহক,</p>
            <ol className="mt-2 space-y-1.5">
              {policyNotes.map((note, index) => (
                <li key={note}>
                  {bnDigits(index + 1)}) {note}
                </li>
              ))}
            </ol>
          </section>
        </div>

                {/* Order summary */}
        <aside className="h-fit rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:sticky lg:top-32">
          <h2 className="flex items-center justify-between text-lg font-extrabold tracking-tight text-zinc-900">
            Order summary
            <span className="rounded-full bg-[#0d9488]/10 px-2.5 py-0.5 text-xs font-extrabold text-[#0f766e]">
              {count} {count === 1 ? "item" : "items"}
            </span>
          </h2>

          {/* Free delivery progress */}
          <div className="mt-4 rounded-xl bg-[#f0fdfa] p-3.5">
            <p className="text-xs font-bold text-[#0f766e]">
              {deliveryCharge === 0
                ? "You've unlocked FREE delivery"
                : `Add ৳${Math.max(0, freeThreshold - subtotal).toLocaleString()} more for FREE delivery`}
            </p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0d9488] to-[#14b8a6] transition-all duration-500"
                style={{
                  width: `${Math.min(100, (subtotal / Math.max(1, freeThreshold)) * 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Coupon Code */}
          <div className="mt-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Promo / Coupon code"
                className="w-full min-w-0 rounded-xl border border-zinc-300 px-3.5 py-2.5 text-xs font-bold uppercase text-zinc-800 outline-none focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/10"
              />
              {appliedCoupon ? (
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setCouponInput("");
                    setCouponError(null);
                  }}
                  className="shrink-0 rounded-xl border border-zinc-300 px-3.5 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  disabled={applyingCoupon || !couponInput.trim()}
                  onClick={handleApplyCoupon}
                  className="shrink-0 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 disabled:opacity-40"
                >
                  {applyingCoupon ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                </button>
              )}
            </div>
            {couponError && (
              <p className="mt-1.5 text-xs font-medium text-red-600">{couponError}</p>
            )}
            {appliedCoupon && (
              <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> Applied {appliedCoupon.code} (-৳{appliedCoupon.discount.toFixed(2)})
              </p>
            )}
          </div>

          <div className="mt-4 space-y-2.5 text-sm text-zinc-700">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-zinc-900">
                ৳ {billedSubtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Product discount</span>
              <span className="font-bold text-rose-600">
                - ৳ {discount.toFixed(2)}
              </span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between">
                <span>Coupon ({appliedCoupon?.code})</span>
                <span className="font-bold text-emerald-600">
                  - ৳ {couponDiscount.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Delivery</span>
              <span
                className={`font-bold ${
                  deliveryCharge === 0 ? "text-emerald-600" : "text-zinc-900"
                }`}
              >
                {deliveryCharge === 0
                  ? "FREE"
                  : `৳ ${deliveryCharge.toFixed(2)}`}
              </span>
            </div>
            <p className="text-[11px] leading-snug text-zinc-400">
              {deliveryHint}
            </p>
          </div>

          <hr className="my-4 border-zinc-200" />

          <div className="flex items-baseline justify-between">
            <span className="text-base font-extrabold text-zinc-900">Total</span>
            <span className="text-2xl font-black tracking-tight text-zinc-900">
              ৳ {grandTotal.toFixed(2)}
            </span>
          </div>

          {checkoutError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {checkoutError}
            </div>
          )}

          <button
            type="submit"
            form="checkout-form"
            disabled={!formValid || isPlacing}
            className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold tracking-wide transition-all ${
              formValid && !isPlacing
                ? "bg-[#0d9488] text-white shadow-sm hover:-translate-y-px hover:bg-[#0f766e] cursor-pointer"
                : "cursor-not-allowed bg-zinc-200 text-zinc-500"
            }`}
          >
            {isPlacing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                PLACING ORDER...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Confirm &amp; Place Order
              </>
            )}
          </button>

          <p className="mt-3 text-center text-xs text-zinc-500">
            {count} {count === 1 ? "item" : "items"} in this order
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 text-center">
            {[
              { Icon: Truck, label: "Fast delivery" },
              { Icon: Banknote, label: "COD available" },
            ].map(({ Icon: TIcon, label }) => (
              <div key={label} className="rounded-xl bg-[#f7f8fc] px-2 py-2.5">
                <TIcon className="mx-auto h-4.5 w-4.5 text-[#0d9488]" />
                <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-zinc-600">{label}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* Mobile sticky total bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Total</p>
            <p className="text-lg font-black text-zinc-900">৳ {grandTotal.toFixed(2)}</p>
          </div>
          <button
            type="submit"
            form="checkout-form"
            disabled={!formValid || isPlacing}
            className={`ml-auto flex items-center gap-1.5 rounded-xl px-5 py-3 text-sm font-extrabold text-white shadow-sm transition-colors ${
              formValid && !isPlacing
                ? "bg-[#0d9488] cursor-pointer"
                : "cursor-not-allowed bg-zinc-300 text-zinc-500"
            }`}
          >
            {isPlacing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Placing...
              </>
            ) : (
              <>
                Place Order <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
