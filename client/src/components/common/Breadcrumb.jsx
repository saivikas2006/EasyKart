import { Link } from "react-router-dom";
import { ChevronRight, House } from "lucide-react";

const Breadcrumb = ({ items = [] }) => {
  return (
    <nav className="mb-4 flex flex-wrap items-center gap-1 text-xs text-gray-500 sm:mb-6 sm:gap-2 sm:text-sm">
      <Link
        to="/"
        className="flex min-w-0 items-center gap-1 sm:gap-2 hover:text-blue-600 transition"
      >
        <House size={16} />
        Home
      </Link>

      {items.map((item, index) => (
        <div
          key={index}
          className="flex min-w-0 items-center gap-1 sm:gap-2"
        >
          <ChevronRight size={16} />

          {item.link ? (
            <Link
              to={item.link}
              className="hover:text-blue-600 transition"
            >
              {item.label}
            </Link>
          ) : (
            <span className="truncate font-semibold text-gray-800">
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
};

export default Breadcrumb;