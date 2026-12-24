import { Link, useNavigate } from "react-router-dom";
import { User, Phone, Mail, Lock } from "lucide-react";
import toast from "react-hot-toast";
import API from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import AuthCard from "./AuthCard";
import AuthField from "./AuthField";

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  async function register(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const { name, mobile, email, password, confirmPassword } = Object.fromEntries(form);
    if (!/^[6-9]\d{9}$/.test(mobile)) return toast.error("Enter a valid mobile number");
    if (password.length < 6) return toast.error("Password must have at least 6 characters");
    if (password !== confirmPassword) return toast.error("Passwords do not match");

    try {
      const { data } = await API.post("/auth/register", { name, mobile, email, password });
      signup(data.user, data.token);
      toast.success(data.message);
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    }
  }

  return (
    <AuthCard title="Create Your Account" description="Join EasyKart and start shopping today.">
      <form onSubmit={register} className="space-y-5">
        <AuthField
          name="name"
          label="Full Name"
          icon={User}
          placeholder="Enter full name"
          autoComplete="name"
        />
        <AuthField
          name="mobile"
          label="Mobile Number"
          type="tel"
          icon={Phone}
          placeholder="9876543210"
          autoComplete="tel"
        />
        <AuthField
          name="email"
          label="Email Address"
          type="email"
          icon={Mail}
          placeholder="example@email.com"
          autoComplete="email"
        />
        <AuthField
          name="password"
          label="Password"
          type="password"
          icon={Lock}
          placeholder="Enter password"
          autoComplete="new-password"
        />
        <AuthField
          name="confirmPassword"
          label="Confirm Password"
          type="password"
          icon={Lock}
          placeholder="Confirm password"
          autoComplete="new-password"
        />
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" required /> I agree to the Terms &amp; Conditions
        </label>
        <button
          type="submit"
          className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 py-4 font-bold text-white"
        >
          CREATE ACCOUNT
        </button>
        <p className="text-center text-sm">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-blue-600 hover:underline">
            Login
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
