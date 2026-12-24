import { ArrowUpDown } from "lucide-react";

const CategoryToolbar = ({ totalProducts, sortOption, setSortOption }) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-5">
      {/* Left */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Showing {totalProducts} Products</h3>

        <p className="text-gray-500 text-sm">Find the perfect product for your needs.</p>
      </div>

      {/* Right */}
      <div className="flex items-center gap-4">
        {/* Sort */}
        <div className="relative w-full md:w-auto">
          <ArrowUpDown size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />

          <select
            aria-label="Sort products" value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="w-full pl-10 pr-6 py-2.5 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
          >
            <option value="featured">Featured</option>
            <option value="latest">Latest</option>
            <option value="price-low">Lowest price first</option>
            <option value="price-high">Highest price first</option>
            <option value="rating">Highest Rated</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default CategoryToolbar;
