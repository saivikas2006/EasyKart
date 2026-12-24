import { searchProducts } from "../../../utils/products";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FiSearch,
  FiHeart,
  FiShoppingCart,
  FiShoppingBag,
  FiUser,
} from "react-icons/fi";

import Logo from "../../common/Logo/Logo";
import { useProducts } from "../../../context/ProductContext";
import SearchSuggestions from "../../Search/SearchSuggestions";

import { useCart } from "../../../context/CartContext";
import { useWishlist } from "../../../context/WishlistContext";
import { useAuth } from "../../../context/AuthContext";

function Navbar() {
  const { products, sample, fetchProducts } = useProducts();
  const navigate = useNavigate();

  const { user } = useAuth();
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();

  const [query, setQuery] = useState("");

  const filteredProducts = searchProducts(products, query);

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-md">
      <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-3 pb-3 md:h-20 md:grid-cols-[auto_minmax(0,1fr)_auto] md:px-6 md:pb-0 lg:gap-x-6">

        {/* Logo */}
        <Logo />

        {/* Search */}
        <div className="col-span-2 row-start-2 flex min-w-0 justify-center md:col-span-1 md:row-start-auto">
          <div className="relative w-full max-w-[600px]">

            <div className="flex h-10 md:h-12 items-center rounded-full bg-gray-100 px-4">
              <FiSearch className="mr-3 text-xl text-gray-500" />

              <input
                type="text"
                value={query}
                aria-label="Search products" placeholder="Search products and brands"
                className="min-w-0 w-full bg-transparent text-gray-700 outline-none placeholder:text-gray-500"
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && query.trim()) {
                    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
                    setQuery("");
                  }
                }}
              />
            </div>

            <SearchSuggestions
              query={query}
              results={filteredProducts}
            />
          </div>
        </div>

        {/* Right Icons */}
        <div className="flex items-center justify-end gap-0 md:gap-5 lg:gap-7">

          {/* Wishlist */}
          <Link className="p-2 md:p-0" to="/wishlist" aria-label="Wishlist">
            <div className="relative transition hover:scale-110">
              <FiHeart className="text-2xl md:text-[28px] hover:text-red-500" />

              {wishlistCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-lg">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </div>
          </Link>

          {/* Shop */}
          <Link
            to="/shop" aria-label="Shop"
            className="flex items-center gap-2 rounded-xl px-2 md:px-3 py-2 transition-all duration-200 hover:bg-orange-50 hover:text-orange-500"
          >
            <FiShoppingBag className="text-2xl md:text-[28px]" />

            <span className="hidden max-w-32 truncate text-sm font-semibold lg:block">
              Shop
            </span>
          </Link>

          {/* Cart */}
          <Link className="p-2 md:p-0" to="/cart" aria-label="Cart">
            <div className="relative transition hover:scale-110">
              <FiShoppingCart className="text-2xl md:text-[28px] hover:text-blue-600" />

              {itemCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white shadow-lg">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </div>
          </Link>

          {/* Account */}
          <Link
            to={user ? "/account" : "/login"} aria-label={user ? "Account" : "Log in"}
            className="flex items-center gap-2 p-2 md:p-0 transition hover:text-orange-500"
          >
            <FiUser className="text-2xl md:text-[28px]" />

            {user && (
              <span className="hidden max-w-32 truncate text-sm font-semibold lg:block">
                {user.guest ? "Guest" : user.name}
              </span>
            )}
          </Link>

        </div>

      </div>
      {sample && (
        <div role="status" className="bg-amber-50 py-2 px-3 text-center text-sm text-amber-950">
          Sample catalog · Live prices and stock unavailable.{" "}
          <button type="button" onClick={fetchProducts} className="font-semibold underline">Retry</button>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
