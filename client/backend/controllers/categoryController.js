import Category from "../models/Category.js";

export const getCategories = async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });

  res.json({ success: true, categories });
};

export const createCategory = async (req, res) => {
  const category = await Category.create(req.body);

  res.status(201).json({ success: true, category });
};

export const updateCategory = async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, category });
};

export const deleteCategory = async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);

  res.json({ success: true, message: "Category Deleted" });
};
