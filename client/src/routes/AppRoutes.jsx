import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import ShoppingAssistant from "../components/Assistant/ShoppingAssistant";
import ProtectedRoute from "../components/ProtectedRoute";

const Home = lazy(() => import("../pages/Home/Home"));
const Shop = lazy(() => import("../pages/Shop/Shop"));
const CategoryPage = lazy(() => import("../pages/Category/CategoryPage"));
const FeaturedPage = lazy(() => import("../pages/Featured/FeaturedPage"));
const ProductPage = lazy(() => import("../pages/Product/ProductPage"));
const SearchPage = lazy(() => import("../pages/Search/SearchPage"));
const Cart = lazy(() => import("../pages/Cart/Cart"));
const Wishlist = lazy(() => import("../pages/Wishlist/Wishlist"));
const Login = lazy(() => import("../pages/Auth/Login"));
const Signup = lazy(() => import("../pages/Auth/Signup"));
const ForgotPassword = lazy(() => import("../pages/Auth/ForgotPassword"));
const Checkout = lazy(() => import("../pages/Checkout/Checkout"));
const Orders = lazy(() => import("../pages/Orders/Orders"));
const OrderDetails = lazy(() => import("../pages/OrderDetails/OrderDetails"));
const OrderSuccess = lazy(() => import("../pages/OrderSuccess/OrderSuccess"));
const Addresses = lazy(() => import("../pages/Address/Address"));
const Account = lazy(() => import("../pages/Account/Account"));
const Support = lazy(() => import("../pages/Support/Support"));
const Settings = lazy(() => import("../pages/Settings/Settings"));
const Dashboard = lazy(() => import("../pages/Admin/Dashboard"));
const Products = lazy(() => import("../pages/Admin/Products"));
const AdminOrders = lazy(() => import("../pages/Admin/Orders"));
const Customers = lazy(() => import("../pages/Admin/Customers"));
const Setting = lazy(() => import("../pages/Admin/Settings"));
const EditProduct = lazy(() => import("../pages/Admin/EditProduct"));
const NotFound = lazy(() => import("../pages/NotFound/NotFound"));
const Categories = lazy(() => import("../pages/Admin/Categories"));

function AppRoutes() {
  return (
    <>
      <ShoppingAssistant />
      <Suspense fallback={<p className="p-8 text-center">Loading…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/featured" element={<FeaturedPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />

          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route path="/order-success" element={<OrderSuccess />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderDetails />} />
            <Route path="/addresses" element={<Addresses />} />
          </Route>

          <Route element={<ProtectedRoute allowGuest />}>
            <Route path="/account" element={<Account />} />
            <Route path="/support" element={<Support />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          <Route path="/admin" element={<ProtectedRoute adminOnly />}>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<Products />} />
            <Route path="products/edit/:id" element={<EditProduct />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="categories" element={<Categories />} />
            <Route path="customers" element={<Customers />} />
            <Route path="settings" element={<Setting />} />
          </Route>

          <Route path="/not-found" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default AppRoutes;
