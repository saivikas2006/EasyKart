import { motion } from "framer-motion";
import logo from "../../assets/logos/easykart-logo.png";

export default function AuthCard({ title, description, children }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 px-5 py-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl"
      >
        <header className="mb-8 text-center">
          <img src={logo} alt="EasyKart" className="mx-auto h-24" />
          <h1 className="mt-4 text-4xl font-bold text-blue-600">EasyKart</h1>
          <h2 className="mt-5 text-2xl font-bold text-slate-900">{title}</h2>
          <p className="mt-2 text-slate-500">{description}</p>
        </header>
        {children}
        <p className="mt-6 text-center text-xs text-slate-400">© 2026 EasyKart</p>
      </motion.div>
    </main>
  );
}
