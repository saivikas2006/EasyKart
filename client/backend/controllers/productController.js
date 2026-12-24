import Product from "../models/product.js";

export const getProducts = async (req, res) => {
  const products = await Product.find({ isActive: true });

  res.json({ success: true, count: products.length, products });
};

export const getProduct = async (req, res) => {
  const product = await Product.findOne({
    slug: req.params.slug,
  });

  if (!product) {
    return res.status(404).json({ success: false, message: "Product Not Found" });
  }

  res.json({ success: true, product });
};

export const getFeaturedProducts = async (req, res) => {
  const products = await Product.find({
    featured: true,
    isActive: true,
  });

  res.json({ success: true, products });
};

export const getProductsByCategory = async (req, res) => {
  const products = await Product.find({
    category: req.params.category,
    isActive: true,
  });

  res.json({ success: true, products });
};

export const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: "Product Not Found" });
  }

  res.json({ success: true, product });
};

export const searchProducts = async (req, res) => {
  const keyword = String(req.query.keyword || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const products = await Product.find({
    name: {
      $regex: keyword,
      $options: "i",
    },
    isActive: true,
  });

  res.json({ success: true, products });
};

export const createProduct = async (req, res) => {
  const product = await Product.create(req.body);

  res.status(201).json({ success: true, message: "Product created successfully", product });
};

export const updateProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    return res.status(404).json({ success: false, message: "Product Not Found" });
  }

  res.json({ success: true, message: "Product updated successfully", product });
};

export const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: "Product Not Found" });
  }

  res.json({ success: true, message: "Product deleted successfully" });
};
