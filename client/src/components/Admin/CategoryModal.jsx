import { useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { createCategory, updateCategory } from "../../api/categoryApi";

export default function CategoryModal({ category, onClose, onSaved }) {
  const [saving, setSaving] = useState(false);
  const editing = Boolean(category._id);
  const inputStyle = "w-full rounded-lg border p-3";

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries(form);
    data.isActive = form.has("isActive");

    setSaving(true);
    try {
      if (editing) await updateCategory(category._id, data);
      else await createCategory(data);
      toast.success(editing ? "Category updated" : "Category added");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save category");
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-label="Category"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-lg rounded-xl bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold">{editing ? "Edit" : "Add"} Category</h2>
          <button aria-label="Close" onClick={onClose}>
            <X />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="name"
            placeholder="Category Name"
            defaultValue={category.name}
            className={inputStyle}
            required
          />
          <input
            name="slug"
            placeholder="Slug"
            defaultValue={category.slug}
            className={inputStyle}
            required
          />
          <input
            name="image"
            placeholder="Image URL"
            defaultValue={category.image}
            className={inputStyle}
          />
          <textarea
            name="description"
            placeholder="Description"
            defaultValue={category.description}
            rows={3}
            className={inputStyle}
          />
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isActive" defaultChecked={category.isActive ?? true} />
            Active
          </label>
          <button
            disabled={saving}
            className="w-full rounded-lg bg-blue-600 py-3 text-white hover:bg-blue-700"
          >
            {editing ? "Update" : "Add"} Category
          </button>
        </form>
      </div>
    </div>
  );
}
