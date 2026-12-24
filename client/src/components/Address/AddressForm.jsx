import { useState } from "react";
import toast from "react-hot-toast";
import { addAddress } from "../../api/addressApi";

const fields = [
  { name: "fullName", label: "Full Name" },
  { name: "mobile", label: "Mobile Number", type: "tel" },
  { name: "houseNo", label: "House / Flat No", optional: true },
  { name: "area", label: "Area / Street" },
  { name: "landmark", label: "Landmark", optional: true },
  { name: "city", label: "City" },
  { name: "state", label: "State" },
  { name: "pincode", label: "Pincode" },
];

export default function AddressForm({ onSaved, onCancel }) {
  const [saving, setSaving] = useState(false);
  const inputStyle = "mt-1 w-full rounded-xl border border-slate-300 p-3 focus:border-blue-600";

  async function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setSaving(true);
    try {
      const address = await addAddress(data);
      form.reset();
      toast.success("Address saved");
      onSaved(address);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to save address");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
      {fields.map(({ name, label, type, optional }) => (
        <label key={name} className="text-sm font-medium text-slate-700">
          {label}
          {optional && " (optional)"}
          <input
            name={name}
            type={type}
            placeholder={label}
            className={inputStyle}
            required={!optional}
          />
        </label>
      ))}
      <label className="text-sm font-medium text-slate-700">
        Address type
        <select name="addressType" className={inputStyle}>
          <option>Home</option>
          <option>Work</option>
          <option>Other</option>
        </select>
      </label>
      <div className="flex gap-3 sm:col-span-2">
        <button disabled={saving} className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white">
          {saving ? "Saving…" : "Save Address"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-xl border px-6 py-3">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
