import { useEffect, useState } from "react";
import { ShoppingCart, Heart, Zap } from "lucide-react";
import { useWishlist } from "../../context/WishlistContext";

const StickyPurchaseBar = ({ product, handleAddToCart, handleBuyNow }) => {
  const [visible, setVisible] = useState(false);
  const { toggleWishlist, isWishlisted } = useWishlist();

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 500);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!visible) return null;
  return (
    <div
      className="buy-bar fixed bottom-2 left-1/2 z-50 w-[96%] max-w-5xl -translate-x-1/2"
    >
      <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-xl backdrop-blur-xl lg:justify-between">
        {/* Product Info */}
        <div className="hidden items-center gap-3 lg:flex">
          <div className="h-14 w-14 rounded-2xl bg-slate-100 p-2">
            <img src={product.images[0]} alt={product.name} className="h-full w-full object-contain" />
          </div>

          <div>
            <p className="text-sm font-medium text-blue-600">{product.brand}</p>

            <h3 className="max-w-52 text-sm font-bold text-slate-900 line-clamp-2">{product.name}</h3>

            <div className="mt-1 flex items-center gap-3">
              <span className="text-base font-bold">₹{product.price.toLocaleString()}</span>

              <span className="text-slate-400 line-through">
                ₹{product.originalPrice.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <button
            aria-label="Toggle wishlist"
            onClick={() => toggleWishlist(product)}
            className="rounded-xl border p-2.5 transition hover:bg-red-50 hover:text-red-500"
          >
            <Heart size={22} fill={isWishlisted(product._id) ? "currentColor" : "none"} />
          </button>

          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-3 py-3 sm:px-5 font-semibold text-white shadow-lg transition hover:scale-105"
          >
            <ShoppingCart size={20} />
            Add to Cart
          </button>

          <button
            onClick={handleBuyNow}
            disabled={product.stock <= 0}
            className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-700 px-3 py-3 sm:px-5 font-semibold text-white shadow-lg transition hover:scale-105"
          >
            <Zap size={20} />
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default StickyPurchaseBar;
