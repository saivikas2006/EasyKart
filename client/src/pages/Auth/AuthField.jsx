import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AuthField({ label, icon: Icon, type = "text", name, ...input }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={name} className="mb-2 block font-medium text-slate-700">
        {label}
      </label>
      <div className="flex items-center rounded-2xl border border-slate-300 px-4 focus-within:border-blue-600">
        <Icon size={20} className="shrink-0 text-slate-400" />
        <input
          id={name}
          name={name}
          type={visible ? "text" : type}
          required
          className="w-full min-w-0 px-4 py-4 outline-none"
          {...input}
        />
        {type === "password" && (
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>
    </div>
  );
}
