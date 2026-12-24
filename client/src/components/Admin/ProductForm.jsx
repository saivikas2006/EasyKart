import { useState } from "react";
import toast from "react-hot-toast";
import { createProduct, updateProduct } from "../../api/productApi";
import { useProducts } from "../../context/ProductContext";

const fields = [
  { name: "name", label: "Product Name" },
  { name: "brand", label: "Brand" },
  { name: "category", label: "Category" },
  { name: "price", label: "Price", type: "number" },
  { name: "originalPrice", label: "Original Price", type: "number" },
  { name: "discount", label: "Discount", type: "number", initial: 0 },
  { name: "stock", label: "Stock", type: "number", initial: 0 },
];

export default function ProductForm({ product = {}, onClose }) {
  const { fetchProducts } = useProducts();
  const [image, setImage] = useState(product.images?.[0] || "");
  const [saving, setSaving] = useState(false);
  const editing = Boolean(product._id);
  const inputStyle = "min-w-0 rounded-lg border p-3";

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries(form);
    data.featured = form.has("featured");
    // Editing the cover image should preserve the rest of the gallery.
    data.images = [image, ...(product.images?.slice(1) || [])].filter(Boolean);
    setSaving(true);
    try {
      if (editing) await updateProduct(product._id, data);
      else await createProduct(data);
      toast.success(editing ? "Product updated" : "Product added");
      await fetchProducts();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save product");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {!editing && (
        <>
          <input type="number" name="id" placeholder="Product ID" className={inputStyle} required />
          <input name="slug" placeholder="Slug" className={inputStyle} required />
        </>
      )}
      {fields.map(({ name, label, type, initial }) => (
        <input
          key={name}
          name={name}
          type={type}
          placeholder={label}
          aria-label={label}
          defaultValue={product[name] ?? initial}
          className={inputStyle}
          required
        />
      ))}
      <input
        value={image}
        onChange={(event) => setImage(event.target.value)}
        placeholder="Image URL"
        className={inputStyle}
      />
      <textarea
        name="description"
        rows={4}
        placeholder="Description"
        defaultValue={product.description}
        className="rounded-lg border p-3 sm:col-span-2"
        required
      />
      <label className="flex items-center gap-2">
        <input type="checkbox" name="featured" defaultChecked={product.featured} />
        Featured Product
      </label>
      {editing && image && (
        <img src={image} alt="Preview" className="h-40 w-40 rounded-lg border object-contain" />
      )}
      <div className="flex justify-end gap-4 sm:col-span-2">
        <button type="button" onClick={onClose} className="rounded-lg bg-gray-200 px-6 py-3">
          Cancel
        </button>
        <button
          disabled={saving}
          className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
        >
          {editing ? "Update" : "Save"} Product
        </button>
      </div>
    </form>
  );
}
