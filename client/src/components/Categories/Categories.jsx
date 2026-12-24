import CategoryCard from "./CategoryCard";
import categoryData from "./categoryData";

const Categories = () => {
  return (
    <section className="py-9 lg:py-16 bg-gradient-to-b from-blue-50 to-white">

      <div className="max-w-7xl mx-auto px-3 sm:px-6">

        {/* Heading */}

        <div className="text-center mb-5 lg:mb-10">

          <h2 className="text-2xl md:text-4xl lg:text-5xl font-extrabold text-gray-900">
            Explore Categories
          </h2>

          <p className="mt-2 text-gray-600 text-sm md:text-lg">
            Discover premium collections crafted for every lifestyle.
          </p>

        </div>

        {/* Grid */}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-5 lg:gap-7">

          {categoryData.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
            />
          ))}

        </div>

      </div>

    </section>
  );
};

export default Categories;