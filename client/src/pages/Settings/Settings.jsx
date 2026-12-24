import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft, ArrowUpRight, AudioLines, Bell, ChevronDown, ChevronRight, FileText,
  Globe, Info, LogOut, Mic, Moon, ShieldCheck, Star, User, Volume2,
} from "lucide-react";
import API from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { speechRates, usePreference } from "../../hooks/usePreference";

const card = "overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm";
const row = "flex w-full items-center gap-3 py-4 text-left text-[15px] font-semibold";
const note = "mt-1 block text-sm font-normal leading-5 text-slate-600";
const link = "font-semibold text-blue-700 hover:underline";

function Switch({ icon: Icon, title, hint, checked, onChange }) {
  return (
    <button className={row} role="switch" aria-checked={checked} aria-label={title} onClick={() => onChange(!checked)}>
      <Icon size={20} className="shrink-0 text-indigo-600" />
      <span className="flex-1">{title}<span className={note}>{hint}</span></span>
      <span className={"flex h-6 w-11 shrink-0 rounded-full p-1 " + (checked ? "bg-indigo-600" : "bg-slate-400")}>
        <span className={"size-4 rounded-full bg-[#fff] shadow transition-transform " + (checked ? "translate-x-5" : "")} />
      </span>
    </button>
  );
}

function Details({ icon: Icon, title, children }) {
  return (
    <details className="group">
      <summary className={row + " cursor-pointer list-none"}>
        <Icon size={19} className="text-indigo-600" />{title}
        <ChevronDown size={17} className="ml-auto group-open:rotate-180" />
      </summary>
      <div className="space-y-3 pb-5 text-sm leading-6 text-slate-600">{children}</div>
    </details>
  );
}

function VoiceSettings() {
  const [handsFree, setHandsFree] = usePreference("wake", false);
  const [sound, setSound] = usePreference("sound", true);
  const [rate, setRate] = usePreference("voice-rate", 1);
  const canSpeak = window.speechSynthesis && window.SpeechSynthesisUtterance;

  return (
    <section className={card}>
      <div className="flex items-center gap-3 bg-linear-to-r from-indigo-950 via-indigo-800 to-indigo-600 p-5 text-white sm:p-6">
        <AudioLines size={32} className="shrink-0 text-teal-200" />
        <h2 className="text-xl font-bold">Easy voice</h2>
        <Link to="/" className="ml-auto flex items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-sm font-semibold hover:bg-white/25">
          Try Easy <ArrowUpRight size={16} />
        </Link>
      </div>
      <div className="divide-y divide-slate-100 px-5 sm:px-6">
        <Switch icon={Mic} title="Hands-free listening" checked={handsFree}
          hint="Listen on the homepage after the intro. Allow the mic when prompted."
          onChange={setHandsFree} />
        <Switch icon={Volume2} title="Spoken replies" checked={sound} onChange={setSound}
          hint="Read Easy’s answers aloud in English." />
        <fieldset disabled={!sound} className="py-5 disabled:opacity-50">
          <legend className="float-left mb-3 text-[15px] font-semibold">Speech speed</legend>
          <div className="clear-both flex gap-1 rounded-2xl bg-slate-100 p-1">
            {["Slower", "Normal", "Faster"].map((label, index) => {
              const speed = speechRates[index];
              return (
                <button key={label} onClick={() => setRate(speed)} aria-pressed={rate === speed}
                  className="flex-1 rounded-xl py-2.5 text-sm font-semibold text-slate-600 aria-pressed:bg-indigo-600 aria-pressed:text-white">
                  {label}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="space-y-2 py-5 text-sm leading-5 text-slate-600">
          {sound && !canSpeak && <p>Spoken replies are unavailable in this browser. You can still use chat.</p>}
          <p>When you see <strong>Listening…</strong>, say “Show me phones”, “Open the first one”, then “Buy now”. You’ll review the order before confirming.</p>
          <p>Your browser may process speech online. The backup mic downloads about 65 MB. Say “Stop listening” to turn hands-free off.</p>
        </div>
      </div>
    </section>
  );
}

function Rating() {
  const [saved, setSaved] = useState(null);
  const [rating, setRating] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    API.get("/users/me/rating", { signal: controller.signal })
      .then(({ data }) => {
        setSaved(data.rating || 0);
        setRating(data.rating || 0);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Couldn’t load your rating. Refresh to try again.");
      });
    return () => controller.abort();
  }, []);

  async function save() {
    setSaving(true);
    setError("");
    try {
      await API.put("/users/me/rating", { rating });
      setSaved(rating);
    } catch {
      setError("Couldn’t save your rating. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={card + " p-5 sm:p-6"}>
      <h2 className="text-lg font-bold">Rate EasyKart</h2>
      <p role="status" className={note}>{error || (saved === null ? "Loading…" : saved ? "Your rating is " + saved + " out of 5." : "How was your shopping experience?")}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} aria-label={n === 1 ? "1 star" : n + " stars"} aria-pressed={rating === n}
              className="grid size-10 place-items-center" disabled={saving || saved === null} onClick={() => setRating(n)}>
              <Star className={n <= rating ? "fill-amber-400 text-amber-500" : "text-slate-400"} />
            </button>
          ))}
        </div>
        <button disabled={!rating || saved === rating || saving} onClick={save}
          className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
          {saving ? "Saving…" : "Save rating"}
        </button>
      </div>
    </section>
  );
}

export default function Settings() {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = usePreference("dark", false);
  const [notifications, setNotifications] = usePreference("notifications", true);
  const [remembered, setRemembered] = useState(() => {
    try {
      return Boolean(localStorage.getItem("easykart-remember"));
    } catch {
      return false;
    }
  });

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <Link className={link + " inline-flex items-center gap-2 text-sm"} to={user ? "/account" : "/"}>
          <ArrowLeft size={16} />{user ? "My account" : "EasyKart home"}
        </Link>
        <h1 className="mt-5 text-4xl font-bold tracking-tight">Settings</h1>
        <p className="mt-2 mb-6 text-slate-600">Voice and shopping preferences are saved in this browser.</p>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="min-w-0 space-y-5">
            <VoiceSettings />
            {isLoggedIn ? <Rating /> : (
              <section className={card + " p-5"}>
                <h2 className="mb-2 font-bold">Rate EasyKart</h2>
                <Link className={link} to="/login" state={{ returnTo: "/settings" }}>Sign in to rate your experience</Link>
              </section>
            )}
          </div>

          <div className="min-w-0 space-y-5">
            <section className={card + " divide-y divide-slate-100 px-5 sm:px-6"}>
              <Link className={row} to={isLoggedIn ? "/account" : "/login"} state={{ returnTo: "/settings" }}>
                <User size={20} className="text-indigo-600" />
                <span className="min-w-0 flex-1">Profile<span className={note + " truncate"}>{isLoggedIn ? user.name + " · " + user.email : "Sign in to view your account"}</span></span>
                <ChevronRight size={18} />
              </Link>
              <Switch icon={Moon} title="Dark mode" hint="Use darker colours across EasyKart." checked={dark} onChange={setDark} />
              <Switch icon={Bell} title="Notifications" hint="Show in-app confirmations and coupon suggestions." checked={notifications} onChange={setNotifications} />
              <div className={row}><Globe size={19} className="text-indigo-600" />Language<span className="ml-auto font-normal text-slate-600">English</span></div>
            </section>
            <section className={card + " divide-y divide-slate-100 px-5 sm:px-6"}>
              <Details icon={ShieldCheck} title="Privacy & Security">
                <p>Hands-free listening applies to this browser, even after logout. Turn it off above on a shared device. You can revoke mic access in your browser’s site settings.</p>
                <p>EasyKart saves your cart, addresses, orders and rating with your account. Keep passwords and payment details out of chat.</p>
                {isLoggedIn && <Link to="/addresses" className={link + " block"}>Manage saved addresses</Link>}
                {remembered ? <button className={link} onClick={() => {
                  localStorage.removeItem("easykart-remember");
                  setRemembered(false);
                }}>Forget saved sign-in email or phone</button> : <p role="status">No saved sign-in email or phone.</p>}
              </Details>
              <Details icon={FileText} title="Terms & Conditions">
                <p>EasyKart is a demo store. No money is collected and no products are shipped. Confirming an order saves it to your account.</p>
                <p>Check the items, quantities, delivery address and total before confirming. The store checks prices and stock again when you order.</p>
              </Details>
              <Details icon={Info} title="About EasyKart">
                <p>EasyKart v1.0.0 · Browse products, compare prices and shop with Easy by voice or chat in English.</p>
                {user && <Link className={link} to="/support">Help & support</Link>}
              </Details>
            </section>
            {user && <button className="flex items-center gap-2 rounded-xl px-5 py-3 font-semibold text-rose-600"
              onClick={() => { logout(); navigate("/login", { replace: true }); }}>
              <LogOut size={18} />{isLoggedIn ? "Logout" : "Exit guest mode"}
            </button>}
          </div>
        </div>
      </div>
    </main>
  );
}
