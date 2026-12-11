"use client";

import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Package,
  Phone,
  Truck,
  User,
  LogOut,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  loginCustomerApi,
  registerCustomerApi,
  fetchCustomerProfileApi,
  fetchCustomerOrdersApi,
  logoutCustomerApi,
  syncCloudWishlistApi,
} from "@/lib/api";

const inputClass =
  "h-11 w-full rounded-lg border border-zinc-300 bg-white pl-10 pr-4 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/10";

const labelClass =
  "block text-xs font-bold uppercase tracking-wider text-zinc-700";

type CustomerProfile = {
  id?: number;
  user_id?: number;
  name: string;
  email: string;
  phone?: string;
  address_line_1?: string;
  city?: string;
  total_spent?: number;
  total_orders?: number;
};

type CustomerOrder = {
  id: number;
  order_number: string;
  status: string;
  payment_status: string;
  payment_method: string;
  total: number;
  created_at: string;
  items?: Array<{
    id: number;
    product_name: string;
    unit_price: number;
    quantity: number;
    total: number;
  }>;
};

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Authenticated State
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [activeAccountTab, setActiveAccountTab] = useState<"profile" | "orders">("profile");

  // Form States
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  // Register States
  const [fullName, setFullName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPhone, setRegisterPhone] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Status & Feedback
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(null);

  // Check login state on mount via HttpOnly session cookie
  useEffect(() => {
    let active = true;
    fetchCustomerProfileApi().then((res) => {
      if (!active) return;
      if (res?.success && res.data) {
        setProfile(res.data);
        fetchCustomerOrdersApi().then((oRes) => {
          if (active && oRes?.success && Array.isArray(oRes.data)) {
            setOrders(oRes.data);
          }
        });
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const triggerToast = (msg: string, error = false) => {
    setToast({ msg, error });
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await loginCustomerApi({ identifier, password });
      if (res.success && res.data) {
        setProfile(res.data);

        // Sync local wishlist to cloud
        try {
          const localWishlist = JSON.parse(localStorage.getItem("dewmart-wishlist") || "[]");
          if (Array.isArray(localWishlist) && localWishlist.length > 0) {
            syncCloudWishlistApi(localWishlist);
          }
        } catch {}

        // Fetch orders
        fetchCustomerOrdersApi().then((oRes) => {
          if (oRes?.success && Array.isArray(oRes.data)) {
            setOrders(oRes.data);
          }
        });

        triggerToast(res.message || "Welcome back! You have successfully signed in.");
      } else {
        triggerToast(res.message || "Invalid credentials. Please try again.", true);
      }
    } catch {
      triggerToast("Network error. Please try again.", true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registerPassword !== confirmPassword) {
      triggerToast("Passwords do not match!", true);
      return;
    }
    setSubmitting(true);

    try {
      const res = await registerCustomerApi({
        name: fullName,
        email: registerEmail,
        phone: registerPhone || undefined,
        password: registerPassword,
        password_confirmation: confirmPassword,
      });

      if (res.success && res.data) {
        setProfile(res.data);

        triggerToast(res.message || "Account created successfully! Welcome to Dew Mart BD.");
      } else {
        triggerToast(res.message || "Failed to create account. Please check your details.", true);
      }
    } catch {
      triggerToast("Network error. Please check your connection.", true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    logoutCustomerApi().catch(() => undefined);
    setProfile(null);
    setOrders([]);
    triggerToast("You have been signed out.");
  };

  return (
    <div className="flex min-h-[calc(100vh-140px)] flex-1 items-center justify-center bg-[#f4f6fb] px-4 py-10 sm:py-14">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl px-5 py-3.5 text-sm font-medium text-white shadow-2xl ${
            toast.error ? "bg-red-600" : "bg-zinc-900"
          }`}
        >
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full ${
              toast.error ? "bg-red-700" : "bg-emerald-500"
            } text-white`}
          >
            <Check className="h-4 w-4 stroke-[3]" />
          </span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* If Authenticated: CUSTOMER DASHBOARD */}
      {profile ? (
        <div className="w-full max-w-4xl overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0d9488]">
                Member Area
              </span>
              <h1 className="mt-1 text-2xl font-black text-zinc-900 sm:text-3xl">
                Hello, {profile.name}!
              </h1>
              <p className="mt-0.5 text-sm text-zinc-500">{profile.email}</p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-bold text-zinc-700 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>

          {/* Dashboard Tabs */}
          <div className="mt-6 flex border-b border-zinc-200">
            <button
              type="button"
              onClick={() => setActiveAccountTab("profile")}
              className={`border-b-2 px-6 py-3 text-sm font-bold transition-colors ${
                activeAccountTab === "profile"
                  ? "border-[#0d9488] text-[#0d9488]"
                  : "border-transparent text-zinc-500 hover:text-zinc-800"
              }`}
            >
              Account Details
            </button>
            <button
              type="button"
              onClick={() => setActiveAccountTab("orders")}
              className={`border-b-2 px-6 py-3 text-sm font-bold transition-colors ${
                activeAccountTab === "orders"
                  ? "border-[#0d9488] text-[#0d9488]"
                  : "border-transparent text-zinc-500 hover:text-zinc-800"
              }`}
            >
              My Orders ({orders.length})
            </button>
          </div>

          {/* TAB 1: Profile Details */}
          {activeAccountTab === "profile" && (
            <div className="mt-8 space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Total Orders
                  </p>
                  <p className="mt-2 text-2xl font-black text-zinc-900">
                    {profile.total_orders || orders.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Total Spend
                  </p>
                  <p className="mt-2 text-2xl font-black text-[#0d9488]">
                    ৳ {Number(profile.total_spent || 0).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Member Tier
                  </p>
                  <p className="mt-2 text-2xl font-black text-emerald-600">
                    Dew Mart BD Club
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 p-6">
                <h3 className="text-base font-bold text-zinc-900">Contact & Shipping</h3>
                <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <span className="text-xs text-zinc-500">Full Name</span>
                    <p className="font-semibold text-zinc-900">{profile.name}</p>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-500">Email Address</span>
                    <p className="font-semibold text-zinc-900">{profile.email}</p>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-500">Phone Number</span>
                    <p className="font-semibold text-zinc-900">
                      {profile.phone || "Not set yet"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-500">Default City / Address</span>
                    <p className="font-semibold text-zinc-900">
                      {profile.city || profile.address_line_1 || "Added during checkout"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Link
                  href="/wishlist"
                  className="rounded-lg bg-[#0d9488] px-6 py-3 text-xs font-bold tracking-wider text-white transition-opacity hover:opacity-90"
                >
                  VIEW SAVED WISHLIST
                </Link>
                <Link
                  href="/new-in"
                  className="rounded-lg border border-zinc-300 px-6 py-3 text-xs font-bold tracking-wider text-zinc-700 transition-colors hover:border-[#0d9488] hover:text-[#0d9488]"
                >
                  CONTINUE SHOPPING
                </Link>
              </div>
            </div>
          )}

          {/* TAB 2: Orders List */}
          {activeAccountTab === "orders" && (
            <div className="mt-8 space-y-4">
              {orders.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-12 text-center">
                  <Package className="mx-auto h-12 w-12 text-zinc-400" />
                  <h3 className="mt-4 text-lg font-bold text-zinc-900">
                    No orders placed yet
                  </h3>
                  <p className="mt-1 text-sm text-zinc-500">
                    Once you make a purchase, track its progress and invoice right here.
                  </p>
                  <Link
                    href="/new-in"
                    className="mt-6 inline-block rounded-md bg-[#0d9488] px-6 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                  >
                    START SHOPPING
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => (
                    <div
                      key={ord.order_number}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-5 transition-shadow hover:shadow-md"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="font-black text-zinc-900">
                            {ord.order_number}
                          </span>
                          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold uppercase text-[#0d9488]">
                            {ord.status}
                          </span>
                        </div>
                        <p className="flex items-center gap-1.5 text-xs text-zinc-500">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(ord.created_at).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <span className="text-xs text-zinc-500">Amount</span>
                          <p className="text-base font-extrabold text-zinc-900">
                            ৳ {Number(ord.total).toLocaleString()}
                          </p>
                        </div>
                        <Link
                          href={`/order-tracking?id=${encodeURIComponent(ord.order_number)}${profile.phone ? `&phone=${encodeURIComponent(profile.phone)}` : ""}`}
                          className="flex items-center gap-1.5 rounded-lg bg-[#0d9488] px-4 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                        >
                          <Truck className="h-3.5 w-3.5" />
                          Track Order
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Unauthenticated: LOGIN & REGISTRATION CARD */
        <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-zinc-200 bg-white px-6 py-8 shadow-[0_25px_60px_-25px_rgba(18,80,155,0.35)] sm:px-10 sm:py-12">
          {/* Brand Header */}
          <div className="text-center">
            <Link href="/" className="inline-flex flex-col items-center leading-none">
              <span className="text-3xl font-black tracking-tight text-[#0d9488]">
                Dew Mart BD
              </span>
              <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.35em] text-zinc-500">
                authentic beauty & skincare
              </span>
            </Link>
          </div>

          <div className="mt-8">
            {/* Toggle Tabs */}
            <div className="flex rounded-xl bg-zinc-100 p-1">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`flex-1 rounded-lg py-2.5 text-sm font-bold transition-all ${
                  mode === "login"
                    ? "bg-white text-[#0d9488] shadow-sm"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`flex-1 rounded-lg py-2.5 text-sm font-bold transition-all ${
                  mode === "register"
                    ? "bg-white text-[#0d9488] shadow-sm"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Create Account
              </button>
            </div>

            {/* LOGIN FORM */}
            {mode === "login" && (
              <form onSubmit={handleLogin} className="mt-7 space-y-4">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">
                    Welcome back
                  </h1>
                  <p className="mt-1.5 text-sm text-zinc-500">
                    Sign in with your mobile number or email to continue.
                  </p>
                </div>

                {/* Email / Phone Field */}
                <div className="space-y-1.5 pt-2">
                  <label className={labelClass}>Phone Number or Email</label>
                  <div className="relative">
                    <input
                      required
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="01XXXXXXXXX or you@example.com"
                      className={inputClass}
                    />
                    <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className={labelClass}>Password</label>
                  </div>
                  <div className="relative">
                    <input
                      required
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`${inputClass} pr-11`}
                    />
                    <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <button
                      type="button"
                      aria-label="Toggle password visibility"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center justify-between pt-0.5 text-xs">
                  <label className="flex cursor-pointer items-center gap-2 text-zinc-700">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded border-zinc-300 text-[#0d9488] focus:ring-[#0d9488]"
                    />
                    <span>Remember me</span>
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0d9488] text-sm font-bold tracking-wider text-white shadow-md shadow-[#0d9488]/25 transition-all hover:bg-[#1660b8] hover:shadow-lg active:scale-[0.99] disabled:opacity-70"
                >
                  {submitting ? "SIGNING IN..." : "SIGN IN"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            {/* REGISTER FORM */}
            {mode === "register" && (
              <form onSubmit={handleRegister} className="mt-7 space-y-4">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">
                    Create Account
                  </h1>
                  <p className="mt-1.5 text-sm text-zinc-500">
                    Join Dew Mart BD to track orders, save wishlists and enjoy fast checkout.
                  </p>
                </div>

                <div className="space-y-1.5 pt-2">
                  <label className={labelClass}>Full Name</label>
                  <div className="relative">
                    <input
                      required
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rahim Chowdhury"
                      className={inputClass}
                    />
                    <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className={labelClass}>Email Address</label>
                  <div className="relative">
                    <input
                      required
                      type="email"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className={labelClass}>Mobile Number (Optional)</label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={registerPhone}
                      onChange={(e) => setRegisterPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className={inputClass}
                    />
                    <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className={labelClass}>Password</label>
                  <div className="relative">
                    <input
                      required
                      type={showPassword ? "text" : "password"}
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className={`${inputClass} pr-11`}
                    />
                    <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <button
                      type="button"
                      aria-label="Toggle password visibility"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className={labelClass}>Confirm Password</label>
                  <div className="relative">
                    <input
                      required
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className={`${inputClass} pr-11`}
                    />
                    <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <button
                      type="button"
                      aria-label="Toggle confirm password visibility"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0d9488] text-sm font-bold tracking-wider text-white shadow-md shadow-[#0d9488]/25 transition-all hover:bg-[#1660b8] hover:shadow-lg active:scale-[0.99] disabled:opacity-70"
                >
                  {submitting ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
