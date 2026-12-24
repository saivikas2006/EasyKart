import { ArrowUpRight, Clock3, Gift, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { money } from "./commands";

export default function GiftResults({ gift, products, loading }) {
  const available = products.filter((p) => p.stock > 0);
  return (
    <>
      <header className="my-7 rounded-3xl border border-violet-100 bg-gradient-to-br from-indigo-50 via-white to-rose-50 px-6 py-6">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-700">
          <Gift size={18} /> Easy’s gift picks {gift.limit && <span> · {gift.limit}</span>}
        </p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">{gift.title}</h1>
        <p className="mt-2 text-sm text-slate-600">
          {gift.alternatives
            ? "These alternatives fit your other filters."
            : "Tell Easy a budget or an interest to narrow down these ideas."}
        </p>
        {gift.timing && (
          <p className="mt-3 flex items-center gap-2 text-sm font-medium text-amber-900">
            <Clock3 size={16} className="shrink-0" />
            {gift.timing}
          </p>
        )}
      </header>
      {loading ? (
        <p>Looking for gifts…</p>
      ) : !available.length ? (
        <p>No in-stock gifts match these filters. Try a different budget.</p>
      ) : (
        <div className="search-grid grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {available.map((p, index) => (
            <Link
              key={p.slug}
              to={"/product/" + p.slug}
              className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
            >
              <div className="relative rounded-2xl bg-slate-50 p-4">
                <span className="absolute left-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-800">
                  {index + 1}
                </span>
                <img src={p.images[0]} alt={p.name} className="h-40 w-full object-contain mix-blend-multiply" />
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-semibold">
                <span className="uppercase tracking-wider text-indigo-700">{p.brand}</span>
                <span className="flex items-center gap-1">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {p.rating}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-slate-900">{p.name}</h3>
              <p className="mb-4 mt-2 flex-1 text-sm leading-6 text-slate-600">{gift.reasons[p.slug]}</p>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <strong className="text-xl">{money(p.price)}</strong>
                <span className="flex items-center gap-1 text-sm font-semibold text-indigo-700">
                  View gift <ArrowUpRight size={17} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
