import Navbar from "../../components/layout/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";

import CartHero from "../../components/Cart/CartHero";
import CartItems from "../../components/Cart/CartItems";
import CartSummary from "../../components/Cart/CartSummary";
import EmptyCart from "../../components/Cart/EmptyCart";
import RecommendedProducts from "../../components/Cart/RecommendedProducts";
import Newsletter from "../../components/Shop/Newsletter/Newsletter";

import { useCart } from "../../context/CartContext";

const Cart = () => {
  const { cartItems, loading } = useCart();

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-50">

        <div className="mx-auto max-w-[1600px] px-3 py-4 md:px-6 md:py-8">

          <CartHero />

          {loading ? <p>Loading cart…</p> : cartItems.length === 0 ? (

            <EmptyCart />

          ) : (

            <>
              <section className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">

                <CartItems />

                <CartSummary />

              </section>

              <RecommendedProducts />

            </>

          )}

          <Newsletter />

        </div>

      </main>

      <Footer />
    </>
  );
};

export default Cart;
