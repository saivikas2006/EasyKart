import { ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";

const OrderSummary = () => {
  const { direct, cartItems, subtotal, shipping, gst, discount, total, itemCount, submitting, placeOrder, loading } =
    useCart();

  return (
    <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xl">
      {/* Heading */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Order Summary</h2>

        <p className="mt-2 text-slate-500">
          {direct
            ? loading ? "Checking availability…" : itemCount ? "Buy Now · Your saved cart stays unchanged." : "Item unavailable. Return to the shop."
            : itemCount + (itemCount === 1 ? " item" : " items") + " in your cart"}
        </p>
      </div>

      {/* Products */}
      <div className="max-h-80 space-y-4 overflow-y-auto">
        {cartItems.map((item) => {
          const product = item.product;

          return (
            <div key={item._id} className="flex items-center gap-4 border-b border-slate-100 pb-4">
              <img
                src={product?.images?.[0]}
                alt={product?.name}
                className="h-16 w-16 rounded-xl border object-cover"
              />

              <div className="flex-1">
                <h4 className="line-clamp-2 font-semibold text-slate-800">{product?.name}</h4>

                <p className="mt-1 text-sm text-slate-500">Qty: {item.quantity}</p>
              </div>

              <span className="font-bold text-slate-900">
                ₹{(Number(product?.price || 0) * item.quantity).toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>

      {/* Price Details */}
      <div className="mt-8 space-y-4 border-t border-dashed pt-6">
        <div className="flex justify-between">
          <span className="text-slate-600">Subtotal</span>

          <span className="font-semibold">₹{subtotal.toLocaleString()}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-slate-600">Shipping</span>

          <span className={shipping === 0 ? "font-semibold text-green-600" : "font-semibold"}>
            {shipping === 0 ? "FREE" : `₹${shipping}`}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-slate-600">GST (18%)</span>

          <span className="font-semibold">₹{gst.toLocaleString()}</span>
        </div>

        {discount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Discount</span>

            <span>-₹{discount.toLocaleString()}</span>
          </div>
        )}
      </div>

      {/* Total */}
      <div className="mt-6 flex items-center justify-between rounded-2xl bg-slate-900 px-5 py-5 text-white">
        <span className="text-lg font-semibold">Total</span>

        <span className="text-3xl font-bold">₹{Math.max(0, total).toLocaleString()}</span>
      </div>

      {/* Trust Badges */}
      <div className="mt-6 space-y-3 rounded-2xl bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <Truck size={20} className="text-blue-600" />

          <span className="text-sm text-slate-700">Free delivery on eligible orders</span>
        </div>

        <div className="flex items-center gap-3">
          <ShieldCheck size={20} className="text-green-600" />

          <span className="text-sm text-slate-700">Review your order before confirming</span>
        </div>
      </div>

      {/* Button */}
      <button
        onClick={placeOrder}
        disabled={submitting || loading || !cartItems.length}
        className="mt-8 flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 py-4 text-lg font-bold text-white shadow-lg transition hover:-translate-y-1 hover:shadow-2xl"
      >
        {submitting ? "Placing order…" : "Place Order"}
        <ArrowRight size={22} />
      </button>

      <Link to={direct ? "/shop" : "/cart"} className="mt-4 block text-center text-sm font-medium text-blue-600 hover:underline">
        {direct ? "← Back to shop" : "← Back to cart"}
      </Link>
    </div>
  );
};

export default OrderSummary;
