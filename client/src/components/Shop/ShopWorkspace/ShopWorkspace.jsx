import { defaultFilters, shopProducts } from "../../../utils/products";
import { useState } from "react";

import Toolbar from "./Toolbar";
import ActiveFilterBar from "./ActiveFilterBar";
import FilterSidebar from "./FilterSidebar";
import ProductGrid from "./ProductGrid";
import Pagination from "./Pagination";

import { useProducts } from "../../../context/ProductContext";

const ShopWorkspace = ({ category }) => {
  const { products, loading, error, fetchProducts } = useProducts();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [filterOpen, setFilterOpen] = useState(false);
  const [view, setView] = useState("grid");

  const [filters, setFilters] = useState({
    ...defaultFilters,
    categories: category ? [category] : [],
  });
  const [currentPage, setCurrentPage] = useState(1);

  const resetPageOnChange = (setter) => (value) => {
    setter(value);
    setCurrentPage(1);
  };

  const filteredProducts = shopProducts(products, search, filters, sort);
  const productsPerPage = 9;
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const start = (currentPage - 1) * productsPerPage;
  const currentProducts = filteredProducts.slice(start, start + productsPerPage);

  function clearFilters() {
    setCurrentPage(1);
    setFilters(defaultFilters);
    setSearch("");
    setSort("featured");
  }

  function removeFilter({ type, value }) {
    const values = filters[type];
    const next = Array.isArray(values) ? values.filter((item) => item !== value) : defaultFilters[type];
    setFilters({ ...filters, [type]: next });
    setCurrentPage(1);
  }

  if (error) {
    return (
      <section className="p-10 text-center">
        <p>Could not load products.</p>
        <button className="mt-3 text-blue-700 underline" onClick={fetchProducts}>
          Try again
        </button>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="pb-20">
        <div className="flex h-96 items-center justify-center">
          <h2 className="text-2xl font-semibold text-slate-600">Loading Products...</h2>
        </div>
      </section>
    );
  }

  return (
    <section className="pb-20">
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <Toolbar
          search={search}
          setSearch={resetPageOnChange(setSearch)}
          sort={sort}
          setSort={resetPageOnChange(setSort)}
          view={view}
          setView={setView}
          totalProducts={filteredProducts.length}
          clearFilters={clearFilters}
        />

        <ActiveFilterBar filters={filters} removeFilter={removeFilter} clearFilters={clearFilters} />

        <button
          type="button"
          className="m-3 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-blue-700 lg:hidden"
          aria-expanded={filterOpen}
          onClick={() => setFilterOpen(!filterOpen)}
        >
          {filterOpen ? "Hide filters" : "Show filters"}
        </button>
        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div className={filterOpen ? "" : "hidden lg:block"}>
            <FilterSidebar filters={filters} setFilters={resetPageOnChange(setFilters)} />
          </div>

          <ProductGrid products={currentProducts} view={view} />
        </div>

        <div className="p-3 md:p-6">
          <Pagination currentPage={currentPage} totalPages={totalPages} setCurrentPage={setCurrentPage} />
        </div>
      </div>
    </section>
  );
};

export default ShopWorkspace;
