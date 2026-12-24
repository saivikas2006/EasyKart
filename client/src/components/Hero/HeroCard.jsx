import { Link } from "react-router-dom";

const themes = {
  blue: ["bg-blue-50", "text-blue-700", "bg-blue-600 hover:bg-blue-700"],
  purple: ["bg-purple-50", "text-purple-700", "bg-purple-600 hover:bg-purple-700"],
  green: ["bg-emerald-50", "text-emerald-800", "bg-emerald-700 hover:bg-emerald-800"],
};

export default function HeroCard({ banner, active }) {
  const [background, color, button] = themes[banner.color];
  return (
    <div
      inert={!active}
      aria-hidden={!active}
      className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ${background} ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <img
        src={banner.image}
        alt=""
        className="absolute inset-x-0 bottom-0 h-[60%] w-full object-cover object-[94%_center] sm:h-full sm:object-center"
      />
      <div
        className={`absolute inset-0 [mask-image:linear-gradient(black_41%,transparent_61%)] sm:hidden ${background}`}
      />
      <div className="absolute inset-0 hidden bg-gradient-to-r from-white/80 via-white/25 to-transparent sm:block" />
      <div className="relative flex h-full flex-col items-start px-5 pt-6 sm:w-[54%] sm:justify-center sm:px-0 sm:pl-[6%] sm:pt-0">
        <span
          className={`rounded-full bg-white/80 px-3 py-1.5 text-[10px] font-bold tracking-widest md:px-4 md:text-xs ${color}`}
        >
          {banner.badge}
        </span>
        <h1 className="mt-3 max-w-xl text-balance text-[clamp(1.6rem,7.5vw,2rem)] font-black leading-[1.1] tracking-tight text-slate-900 sm:text-[clamp(1.95rem,4.35vw,4rem)] lg:mt-5">
          {banner.title}
        </h1>
        <p className="mt-4 hidden max-w-lg text-sm leading-relaxed text-slate-700 sm:block lg:text-lg">
          {banner.description}
        </p>
        <div className="mt-4 flex items-center gap-2 text-xs font-semibold min-[380px]:gap-3 min-[380px]:text-sm lg:mt-7 lg:gap-4 lg:text-base">
          <Link
            to={"/category/" + banner.category}
            className={`rounded-xl px-3 py-3 text-white shadow-md lg:px-6 lg:py-4 ${button}`}
          >
            {banner.button}
          </Link>
          <Link
            to="/shop"
            className={`rounded-xl border border-current bg-white/70 px-3 py-3 hover:bg-white lg:px-6 lg:py-4 ${color}`}
          >
            Explore More
          </Link>
        </div>
      </div>
    </div>
  );
}
