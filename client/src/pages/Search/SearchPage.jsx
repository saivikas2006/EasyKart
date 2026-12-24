import { searchResults } from "../../utils/products";
import GiftResults from "../../components/Assistant/GiftResults";
import { useLocation, useSearchParams } from "react-router-dom";

import Navbar from "../../components/layout/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import Breadcrumb from "../../components/common/Breadcrumb";
import ProductCard from "../../components/common/ProductCard";

import { useProducts } from "../../context/ProductContext";

const SearchPage = () => {
  const { products, loading } = useProducts();
  const gift = useLocation().state?.gift;
  const [searchParams] = useSearchParams();

  const query = searchParams.get("q") || "";

  const results = searchResults(products, searchParams);

  return (
    <>
      <Navbar />

      <section className="search-page max-w-7xl mx-auto py-5 px-3 sm:py-9 md:px-7 lg:px-10 min-h-screen">
        <Breadcrumb
          items={[
            {
              label: "Search",
            },
          ]}
        />

        {gift ? (
          <GiftResults gift={gift} products={results} loading={loading} />
        ) : (
          <>
            <div className="mb-5 md:mb-7">
              <h1 className="text-2xl md:text-4xl font-bold text-gray-900">
                {searchParams.has("items") ? query : "Search Results"}
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                {results.length} result{results.length !== 1 ? "s" : ""} found{" "}
                {!searchParams.has("items") && (
                  <span className="font-semibold text-blue-600">for “{query}”</span>
                )}
              </p>
            </div>

            {loading ? (
              <p>Searching…</p>
            ) : results.length === 0 ? (
              <div className="text-center py-24">
                <h2 className="text-3xl font-bold text-gray-700">No products found</h2>

                <p className="mt-3 text-gray-500">Try searching with another keyword.</p>
              </div>
            ) : (
              <div className="search-grid grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
                {results.map((product, index) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    number={searchParams.has("items") ? index + 1 : null}
                    isSearch
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <Footer />
    </>
  );
};

export default SearchPage;
