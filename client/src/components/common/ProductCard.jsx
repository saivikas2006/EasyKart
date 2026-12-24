import { Heart, ShoppingCart, Star, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";

export default function ProductCard({ product, view, isSearch, number }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const saved = isWishlisted(product._id);
  const sale = product.originalPrice > product.price;
  const discount = Math.round(100 * (1 - product.price / product.originalPrice));
  const list = view === "list";
  const action =
    "flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-1 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 sm:text-sm";
  const url = "/product/" + product.slug;

  return (
    <article
      className={`relative flex h-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-blue-300 hover:shadow-md ${list ? "flex-row" : "flex-col"}`}
    >
      <Link to={url} className={list ? "flex w-full min-w-0" : "flex flex-1 flex-col"}>
        <div
          className={`relative flex items-center justify-center bg-slate-50 ${list ? "w-[36%] max-w-64 shrink-0" : ""}`}
        >
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-[clamp(148px,41vw,202px)] w-full object-contain px-2 pb-3 pt-10 mix-blend-multiply md:h-52 md:px-4 lg:h-56"
          />
          {number ? (
            <span className="absolute left-2 top-2 grid size-7 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-800">
              {number}
            </span>
          ) : (
            sale && (
              <span className="absolute left-2 top-2 rounded-full bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700">
                {discount}% off
              </span>
            )
          )}
        </div>
        <div
          className={`flex min-w-0 flex-1 flex-col gap-1.5 p-3 md:gap-2 md:p-4 ${list ? "pr-9 md:pr-12" : ""} ${isSearch ? "" : "pb-16! md:pb-17!"}`}
        >
          <p className="truncate text-[10px] font-bold uppercase tracking-wider text-blue-700 sm:text-xs">
            {product.brand}
          </p>
          <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-slate-900 md:min-h-12 md:text-lg md:leading-6">
            {product.name}
          </h3>
          <div className="flex flex-wrap items-center gap-1 text-xs font-semibold text-slate-800">
            <Star size={14} className="fill-amber-400 text-amber-400" />
            {product.rating}
            <span className="font-normal text-slate-500">({product.reviews})</span>
          </div>
          {list && <p className="hidden text-sm text-slate-600 sm:line-clamp-2">{product.description}</p>}
          <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0">
            <strong className="text-lg text-slate-950 sm:text-xl">
              ₹{product.price.toLocaleString("en-IN")}
            </strong>
            {sale && (
              <del className="text-xs text-slate-500">₹{product.originalPrice.toLocaleString("en-IN")}</del>
            )}
          </div>
          {isSearch && (
            <span className={action + " mt-1"}>
              View Details <ArrowRight size={15} />
            </span>
          )}
        </div>
      </Link>
      <button
        aria-label={"Wishlist " + product.name}
        aria-pressed={saved}
        onClick={() => toggleWishlist(product)}
        className={`absolute right-1 top-1 grid size-9 place-items-center rounded-full bg-white shadow-sm hover:text-rose-600 ${saved ? "text-rose-600" : "text-slate-600"}`}
      >
        <Heart size={17} fill={saved ? "currentColor" : "none"} />
      </button>
      {!isSearch && (
        <div
          className={`absolute inset-x-3 bottom-3 md:inset-x-4 md:bottom-4 ${list ? "ml-[36%] max-w-52" : ""}`}
        >
          <button
            className={action + " disabled:bg-slate-400"}
            disabled={!product.stock}
            onClick={() => addToCart(product)}
          >
            <ShoppingCart size={15} />
            {product.stock ? "Add to Cart" : "Sold out"}
          </button>
        </div>
      )}
    </article>
  );
}
