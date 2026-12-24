import CheckoutHero from "../../components/Checkout/CheckoutHero";
import CheckoutForm from "../../components/Checkout/CheckoutForm";
import PaymentMethods from "../../components/Checkout/PaymentMethods";
import CouponBox from "../../components/Checkout/CouponBox";
import OrderSummary from "../../components/Checkout/OrderSummary";

const Checkout = () => {
  return (
    <div className="checkout-page min-h-screen bg-slate-50">
      <CheckoutHero />

      <div className="checkout-grid mx-auto grid grid-cols-1 max-w-7xl gap-4 px-3 py-5 md:gap-6 md:px-6 md:py-10 pb-24 lg:grid-cols-3">
        {/* Left Side */}
        <div className="min-w-0 space-y-4 md:space-y-8 lg:col-span-2">
          <CheckoutForm />
          <PaymentMethods />
          <CouponBox />
        </div>

        {/* Right Side */}
        <div>
          <OrderSummary />
        </div>
      </div>
    </div>
  );
};

export default Checkout;