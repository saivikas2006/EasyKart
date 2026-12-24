import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Lock, Mail } from "lucide-react";
import toast from "react-hot-toast";
import API from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import AuthCard from "./AuthCard";
import AuthField from "./AuthField";

export default function Login() {
  const { login, continueAsGuest } = useAuth();
  const navigate = useNavigate();
  const destination = useLocation().state?.returnTo;
  const [showGuestModal, setShowGuestModal] = useState(false);
  const savedLogin = localStorage.getItem("easykart-remember") || "";

  async function handleLogin(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const identifier = form.get("identifier").trim();
    const password = form.get("password");

    try {
      const { data } = await API.post("/auth/login", { identifier, password });
      if (form.has("remember")) localStorage.setItem("easykart-remember", identifier);
      else localStorage.removeItem("easykart-remember");
      login(data.user, data.token);
      toast.success(data.message);
      const admin = destination === "/admin" && data.user.role === "admin";
      navigate(admin || ["/cart", "/settings"].includes(destination) || destination?.startsWith?.("/product/") ? destination : "/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    }
  }

  function startGuestSession() {
    continueAsGuest();
    navigate("/");
  }

  return (
    <>
      <AuthCard title="Welcome Back 👋" description="Login to continue shopping">
        <form onSubmit={handleLogin} className="space-y-5">
          <AuthField
            label="Email or Mobile Number"
            icon={Mail}
            name="identifier"
            placeholder="Enter email or mobile number"
            defaultValue={savedLogin}
            autoComplete="username"
          />
          <AuthField
            label="Password"
            icon={Lock}
            name="password"
            type="password"
            placeholder="Enter password"
            autoComplete="current-password"
          />
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="remember" defaultChecked={Boolean(savedLogin)} /> Remember Me
            </label>
            <Link to="/forgot-password" className="font-medium text-blue-600 hover:underline">
              Forgot Password?
            </Link>
          </div>
          <button
            type="submit"
            className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 py-4 font-bold text-white"
          >
            LOGIN
          </button>
        </form>
        <button
          onClick={() => setShowGuestModal(true)}
          className="mt-4 w-full rounded-2xl border border-orange-300 bg-orange-50 py-4 font-semibold text-orange-700 hover:bg-orange-100"
        >
          Continue as Guest
        </button>
        <p className="my-5 text-center text-sm text-slate-500">New to EasyKart?</p>
        <Link
          to="/signup"
          className="block rounded-2xl bg-gradient-to-r from-green-600 to-emerald-600 py-4 text-center font-bold text-white"
        >
          Create New Account
        </Link>
      </AuthCard>
      {showGuestModal && (
        <div
          role="dialog"
          aria-label="Guest mode"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl">
            <h2 className="text-2xl font-bold">Continue as Guest?</h2>
            <p className="mt-4 text-slate-600">
              Guests can browse and search. Sign in to use the cart, wishlist and checkout.
            </p>
            <div className="mt-8 flex gap-4">
              <button
                onClick={startGuestSession}
                className="flex-1 rounded-2xl bg-orange-600 py-4 font-semibold text-white"
              >
                Continue
              </button>
              <button
                onClick={() => setShowGuestModal(false)}
                className="flex-1 rounded-2xl border py-4 font-semibold"
              >
                Login Instead
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
