import { useState } from "react";

export default function TagInput({ label, value = [], onChange, suggestions = [], placeholder = "Type and press Enter" }) {
  const [text, setText] = useState("");
  const listId = `tags-${label}`;

  const add = () => {
    const tag = text.trim();
    if (tag && !value.includes(tag)) onChange([...value, tag]);
    setText("");
  };

  return (
    <div>
      {label && <label className="label">{label}</label>}
      <div className="flex flex-wrap gap-1 rounded border border-gray-300 bg-white p-1">
        {value.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5">
            {tag}
            <button type="button" className="text-gray-500 hover:text-red-600" onClick={() => onChange(value.filter((t) => t !== tag))}>
              ×
            </button>
          </span>
        ))}
        <input
          className="min-w-32 flex-1 px-1 py-0.5 outline-none"
          list={listId}
          value={text}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add();
            }
          }}
          onBlur={add}
        />
        <datalist id={listId}>
          {suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </div>
    </div>
  );
}
