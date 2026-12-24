import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import AuthCard from "./AuthCard";

export default function ForgotPassword() {
  return (
    <AuthCard
      title="Forgot Password?"
      description="Password reset emails are unavailable. Please contact store support."
    >
      <Link to="/login" className="flex items-center justify-center gap-2 text-blue-600 hover:underline">
        <ArrowLeft size={18} /> Back to Login
      </Link>
    </AuthCard>
  );
}
