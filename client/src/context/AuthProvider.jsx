import { useState } from "react";
import toast from "react-hot-toast";
import { AuthContext } from "./AuthContext";

function getSession() {
  try {
    const user = JSON.parse(localStorage.getItem("easykart-user"));
    const token = localStorage.getItem("easykart-token");
    if (user?.guest) return { user, token: "" };
    if (token && (user?.id || user?._id)) {
      return { user: { ...user, id: user.id || user._id }, token };
    }
  } catch {
    // A corrupt saved profile should not prevent the storefront from opening.
  }
  return { user: null, token: "" };
}

export function AuthProvider({ children }) {
  const [{ user, token }, setSession] = useState(getSession);

  function saveSession(profile, jwt = "") {
    const nextUser = profile && { ...profile, id: profile.id || profile._id };
    if (nextUser) localStorage.setItem("easykart-user", JSON.stringify(nextUser));
    else localStorage.removeItem("easykart-user");
    if (jwt) localStorage.setItem("easykart-token", jwt);
    else localStorage.removeItem("easykart-token");
    setSession({ user: nextUser, token: jwt });
  }

  function continueAsGuest() {
    saveSession({ id: "guest", name: "Guest", email: "", mobile: "", guest: true });
    toast.success("Welcome Guest 👋");
  }

  function logout() {
    saveSession(null);
    toast.success("Logged Out Successfully");
  }

  const value = {
    user,
    token,
    login: saveSession,
    signup: saveSession,
    logout,
    continueAsGuest,
    isLoggedIn: Boolean(user && token),
    isGuest: user?.guest === true,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
