import { useEffect, useLayoutEffect, useState } from "react";
import { ToastBar, Toaster } from "react-hot-toast";
import { usePreference } from "./hooks/usePreference";
import { AnimatePresence } from "framer-motion";

import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import SplashScreen from "./components/SplashScreen/SplashScreen";

import { useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartProvider";
import { WishlistProvider } from "./context/WishlistProvider";

function App() {
  const { user } = useAuth();
  const [showSplash, setShowSplash] = useState(true);
  const [dark] = usePreference("dark", false);
  const [notifications] = usePreference("notifications", true);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2200); // Show splash for 2.2 seconds

    return () => clearTimeout(timer);
  }, []);

  return (
    <BrowserRouter>
      <Toaster position="top-right">
        {(toast) => (notifications || toast.type !== "success") && <ToastBar toast={toast} />}
      </Toaster>
      <AnimatePresence mode="wait">
        {showSplash ? (
          <SplashScreen key="splash" />
        ) : (
          <CartProvider key={user?.id || "anonymous"}>
            <WishlistProvider>
              <AppRoutes />
            </WishlistProvider>
          </CartProvider>
        )}
      </AnimatePresence>
    </BrowserRouter>
  );
}

export default App;
