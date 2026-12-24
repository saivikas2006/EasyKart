import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";
import { WishlistContext } from "./WishlistContext";
import { getWishlist, addToWishlistApi, removeWishlistApi } from "../api/wishlistApi";
import { useList } from "../hooks/useList";

export function WishlistProvider({ children }) {
  const { user, isLoggedIn } = useAuth();
  const { items: wishlist, reload, loading } = useList(getWishlist, user?.id, isLoggedIn);
  const findItem = (id) => wishlist.find((item) => item.product?._id === id);
  const isWishlisted = (id) => Boolean(findItem(id));

  async function removeFromWishlist(id) {
    try {
      await removeWishlistApi(id);
      await reload();
      toast.success("Removed from wishlist");
    } catch {
      toast.error("Failed to remove from wishlist");
    }
  }

  async function toggleWishlist(product) {
    if (!isLoggedIn) return toast.error("Please login first");
    if (!product?._id) return toast.error("Product unavailable");
    const item = findItem(product._id);
    if (item) return removeFromWishlist(item._id);
    try {
      await addToWishlistApi({ productId: product._id });
      await reload();
      toast.success("Added to wishlist");
    } catch {
      toast.error("Failed to add to wishlist");
    }
  }

  const value = {
    wishlist,
    wishlistCount: wishlist.length,
    loading,
    removeFromWishlist,
    toggleWishlist,
    isWishlisted,
  };
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
