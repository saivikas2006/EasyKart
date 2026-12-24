import { ShieldCheck, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const CheckoutHero = () => {
  return (
    <section className="border-b border-slate-200 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 text-white">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-6 md:px-6 md:py-10 lg:flex-row lg:items-center">
        {/* Left */}
        <div>
          <div className="mb-4 flex items-center gap-2 text-sm text-blue-100">
            <Link to="/" className="transition hover:text-white">
              Home
            </Link>

            <ChevronRight size={16} />

            <Link to="/cart" className="transition hover:text-white">
              Cart
            </Link>

            <ChevronRight size={16} />

            <span className="font-semibold text-white">Checkout</span>
          </div>

          <h1 className="text-4xl font-extrabold lg:text-5xl">Checkout</h1>

          <p className="mt-4 max-w-2xl text-blue-100">
            Check your delivery address, payment method and total before placing your order.
          </p>
        </div>

        {/* Right */}
        <div className="rounded-3xl bg-white/10 p-4 sm:p-6 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500 shadow-lg">
              <ShieldCheck size={30} />
            </div>

            <div>
              <h3 className="text-lg font-bold">Cash on delivery</h3>

              <p className="text-sm text-blue-100">Pay when your order arrives</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CheckoutHero;
