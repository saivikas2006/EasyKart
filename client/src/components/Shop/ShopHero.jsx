import { searchProducts } from "../../utils/products";
import { motion } from "framer-motion";

import HeroContent from "./HeroContent";
import HeroProducts from "./HeroProducts";

import { useProducts } from "../../context/ProductContext";
import { useState } from "react";

const ShopHero = () => {
  const { products } = useProducts();
  const [query, setQuery] = useState("");

  const filteredProducts = searchProducts(products, query);

  return (
    <section className="relative mb-4 overflow-hidden rounded-3xl md:mb-8 border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-blue-50 shadow-xl">

      {/* Background Glow */}
      <div className="absolute -left-32 -top-20 h-80 w-80 rounded-full bg-blue-400/20 blur-[140px]" />

      <div className="absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-orange-300/20 blur-[140px]" />

      {/* Decorative Grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg,#000 1px, transparent 1px)",
          backgroundSize: "45px 45px",
        }}
      />

      <div className="relative grid grid-cols-1 items-center gap-4 px-4 py-6 sm:px-7 sm:py-8 lg:grid-cols-2 lg:gap-8 lg:px-10">

        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}

          transition={{
            duration: 0.7,
          }}
        >
          <HeroContent
            query={query}
            setQuery={setQuery}
            filteredProducts={filteredProducts}
          />
        </motion.div>

        <motion.div
          className="hidden min-w-0 lg:block" initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}

          transition={{
            duration: 0.7,
          }}
        >
          <HeroProducts />
        </motion.div>

      </div>
    </section>
  );
};

export default ShopHero;
