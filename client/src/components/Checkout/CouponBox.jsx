import { useState } from "react";
import { TicketPercent, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { usePreference } from "../../hooks/usePreference";
import { useCart } from "../../context/CartContext";

import { calculateTotals } from "../../../backend/utils/pricing";

const CouponBox = () => {
  const { subtotal, setCouponCode, coupon: appliedCoupon } = useCart();
  const [notifications] = usePreference("notifications", true);
  const [input, setInput] = useState("");

  const applyCoupon = () => {
    const code = input.trim().toUpperCase();
    if (!code) return toast.error("Please enter a coupon code");
    if (!calculateTotals(subtotal, code).discount) {
      return toast.error("Invalid coupon or order below the minimum");
    }
    setCouponCode(code);
    toast.success(`${code} applied`);
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-lg">
      {/* Heading */}
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-2xl bg-blue-100 p-3">
          <TicketPercent className="text-blue-600" />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Coupons & Offers
          </h2>

          <p className="text-slate-500">
            Apply a coupon to save more.
          </p>
        </div>
      </div>

      {/* Input */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter coupon code"
          className="min-w-0 flex-1 rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600"
        />

        <button
          onClick={applyCoupon}
          className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-4 font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
        >
          Apply
        </button>
      </div>

      {/* Applied Coupon */}
      {appliedCoupon && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4">
          <CheckCircle2 className="text-green-600" />
          <button type="button" onClick={() => setCouponCode("")} className="text-blue-700 underline">
            Remove
          </button>

          <div>
            <p className="font-semibold text-green-700">
              {appliedCoupon.code} Applied Successfully
            </p>

            <p className="text-sm text-green-600">
              You saved ₹{appliedCoupon.amount}
            </p>
          </div>
        </div>
      )}

      {/* Available Coupons */}
      {notifications && <div className="mt-8 rounded-2xl bg-slate-50 p-5">
        <h3 className="mb-4 font-semibold text-slate-900">
          Available Coupons
        </h3>

        <div className="space-y-3">
          <div className="rounded-xl border border-dashed border-blue-300 bg-white p-4">
            <p className="font-bold text-blue-700">EASY100</p>
            <p className="text-sm text-slate-500">
              Flat ₹100 off on orders of ₹999 or more
            </p>
          </div>

          <div className="rounded-xl border border-dashed border-green-300 bg-white p-4">
            <p className="font-bold text-green-700">SAVE10</p>
            <p className="text-sm text-slate-500">
              10% off on your order
            </p>
          </div>

          <div className="rounded-xl border border-dashed border-orange-300 bg-white p-4">
            <p className="font-bold text-orange-600">WELCOME200</p>
            <p className="text-sm text-slate-500">
              ₹200 off for first-time customers
            </p>
          </div>

        </div>
      </div>}
    </div>
  );
};

export default CouponBox;
