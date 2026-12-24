function keywords(text) {
  return text
    .toLowerCase()
    .replace(/\b(?:smart\s*phones?|mobile(?: phones?)?|mobiles|phones?)\b/g, "smartphone")
    .replace(/\bi ?phones?\b/g, "iphone")
    .replace(/\bsmart\s*watches?\b|\bsmartwatch\b/g, "smart watch")
    .replace(/\b(?:notebooks?|computers?)\b/g, "laptop")
    .replace(/\bfridges?\b/g, "refrigerator")
    .replace(/\btelevisions?\b/g, "tv")
    .replace(/\bgroceries\b/g, "grocery")
    .replace(/\b(laptop|shirt|camera|watch|dress|speaker|shoe|refrigerator)(?:es|s)?\b/g, "$1")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function searchProducts(products, query) {
  const term = keywords(query);
  if (!term) return [];
  return products.filter((p) => {
    let text = keywords([p.name, p.brand, p.category].join(" "));
    if (/\b(?:smart ?phone|iphone|mobile phone)\b/i.test(p.name + " " + p.description)) text += " smartphone";
    return term.split(" ").every((word) => text.includes(word));
  });
}

// Preserve the assistant's order, so "open the second one" matches the grid.
export function searchResults(products, params) {
  if (!params.has("items")) return searchProducts(products, params.get("q") || "");
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  return params
    .get("items")
    .split(",")
    .slice(0, 50)
    .map((slug) => bySlug.get(slug))
    .filter(Boolean);
}

export const defaultFilters = {
  categories: [],
  brands: [],
  rating: 0,
  maxPrice: 200000,
  inStock: false,
};

export function shopProducts(products, search, filters, sort) {
  const results = search.trim() ? searchProducts(products, search) : products;
  const { categories, brands, maxPrice, rating, inStock } = filters;
  const matches = results.filter(
    (product) =>
      (!categories.length || categories.includes(product.category)) &&
      (!brands.length || brands.includes(product.brand)) &&
      product.price <= maxPrice &&
      product.rating >= rating &&
      (!inStock || product.stock > 0),
  );

  switch (sort) {
    case "newest":
      return matches.sort((a, b) => b.id - a.id);
    case "low-high":
      return matches.sort((a, b) => a.price - b.price);
    case "high-low":
      return matches.sort((a, b) => b.price - a.price);
    case "rating":
      return matches.sort((a, b) => b.rating - a.rating);
    default:
      return matches;
  }
}
