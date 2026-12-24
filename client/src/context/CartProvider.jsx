import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../api/axios";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";
import { useProducts } from "./ProductContext";
import { CartContext } from "./CartContext";
import { useList } from "../hooks/useList";
import {
  getCart,
  addToCart as addItem,
  removeFromCart as removeItem,
  updateCartQuantity,
} from "../api/cartApi";
import { calculateTotals } from "../../backend/utils/pricing";

export function CartProvider({ children }) {
  const { user, isLoggedIn } = useAuth();
  const { items: basket, reload, clear, loading: loadingCart } = useList(getCart, user?.id, isLoggedIn);
  const { products, loading: loadingProducts } = useProducts();
  const location = useLocation();
  const [selection, setSelection] = useState(null);
  const quantity = selection?.page === location.key ? selection.quantity : 1;
  function setQuantity(update) {
    setSelection((previous) => ({
      page: location.key,
      quantity: update(previous?.page === location.key ? previous.quantity : 1),
    }));
  }

  // Only the checkout opened by Buy Now uses this selection. The saved cart stays separate.
  const direct = location.pathname === "/checkout" && location.state?.buyNow;
  const selected = direct && products.find((item) => item._id === direct.id);
  const available = selected && selected.isActive !== false && selected.stock >= direct.quantity &&
    Number.isInteger(direct.quantity) && direct.quantity > 0;
  const loading = direct ? loadingProducts : loadingCart;
  const cartItems = !direct ? basket : available ? [{ _id: selected._id, product: selected, quantity: direct.quantity }] : [];
  const [shippingAddress, setShippingAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [couponCode, setCouponCode] = useState("");

  function buyNow(product) {
    if (!isLoggedIn) {
      navigate("/login", { state: { returnTo: "/product/" + product.slug } });
      return false;
    }
    if (product.stock < quantity || product.isActive === false) {
      toast.error("That quantity is unavailable.");
      return false;
    }
    setCouponCode("");
    navigate("/checkout", { state: { buyNow: { id: product._id, quantity } } });
    window.scrollTo(0, 0);
    return true;
  }

  async function changeCart(action, message) {
    if (!isLoggedIn) {
      toast.error("Please login first");
      return false;
    }
    try {
      await action();
      await reload();
      if (message) toast.success(message);
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update the cart");
      return false;
    }
  }

  function addToCart(product) {
    return changeCart(
      () => addItem({ productId: product._id, quantity: product.quantity ?? 1 }),
      `${product.name} added to cart`,
    );
  }

  function removeFromCart(id) {
    return changeCart(() => removeItem(id), "Removed from cart");
  }

  function adjustQuantity(id, delta) {
    const item = basket.find((entry) => entry._id === id);
    if (!item) return;
    const quantity = item.quantity + delta;
    if (quantity < 1) return removeFromCart(id);
    return changeCart(() => updateCartQuantity(id, quantity));
  }

  function completeCheckout() {
    if (!direct) clear();
    setCouponCode("");
    setShippingAddress(null);
    setPaymentMethod("COD");
  }

  const subtotal = cartItems.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const { shippingCharge, gst, discount, totalAmount } = calculateTotals(subtotal, couponCode);
  const navigate = useNavigate();
  const placing = useRef(false);
  const [submitting, setSubmitting] = useState(false);

  // The checkout button and the assistant use the same validation and submission lock.
  async function placeOrder() {
    if (placing.current || loading) return;
    if (!shippingAddress) return void toast.error("Please save or select your address first");
    if (!cartItems.length) return void toast.error("Cart is empty");
    placing.current = true;
    setSubmitting(true);
    try {
      const { data } = await API.post("/checkout", {
        buyNow: Boolean(direct),
        shippingAddress,
        paymentMethod,
        totalAmount,
        coupon: discount ? { code: couponCode } : null,
        reviewedItems: cartItems.map(({ product, quantity }) => ({
          id: product?._id,
          price: product?.price,
          quantity,
        })),
      });
      completeCheckout();
      navigate("/order-success", { state: { order: data.order }, replace: true });
      return data.order;
    } catch (err) {
      toast.error(err.response?.data?.message || "Checkout failed. Check My Orders before retrying.");
    } finally {
      placing.current = false;
      setSubmitting(false);
    }
  }

  const value = {
    buyNow,
    direct: Boolean(direct),
    basket,
    quantity,
    setQuantity,
    placeOrder,
    submitting,
    cartItems,
    loading,
    addToCart,
    removeFromCart,
    completeCheckout,
    increaseQuantity: (id) => adjustQuantity(id, 1),
    decreaseQuantity: (id) => adjustQuantity(id, -1),
    subtotal,
    shipping: shippingCharge,
    gst,
    discount,
    total: totalAmount,
    itemCount,
    shippingAddress,
    setShippingAddress,
    paymentMethod,
    setPaymentMethod,
    coupon: discount ? { code: couponCode, amount: discount } : null,
    setCouponCode,
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
