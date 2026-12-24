import { useSearchParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";

import ShopHero from "../../components/Shop/ShopHero";
import ShopWorkspace from "../../components/Shop/ShopWorkspace/ShopWorkspace";
import RecentlyViewed from "../../components/Shop/RecentlyViewed/RecentlyViewed";
import Newsletter from "../../components/Shop/Newsletter/Newsletter";

const Shop = () => {
  const [params] = useSearchParams();
  const category = params.get("category") || "";
  return (
    <>
      <Navbar />

      <main className="bg-slate-50">
        <div className="mx-auto max-w-[1600px] px-2 py-3 sm:px-5 sm:py-6">

          <ShopHero />

          <ShopWorkspace key={category} category={category} />

          <RecentlyViewed />

          <Newsletter />

        </div>
      </main>

      <Footer />
    </>
  );
};

export default Shop;
