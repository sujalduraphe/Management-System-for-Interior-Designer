import { useEffect, useRef, useState } from "react";

export default function SearchableSelect({ label, options = [], value, onChange, placeholder = "Search..." }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    const close = (e) => boxRef.current && !boxRef.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const filtered = options.filter((option) => option.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="relative" ref={boxRef}>
      {label && <label className="label">{label}</label>}
      <input
        className="input"
        placeholder={selected ? selected.label : placeholder}
        value={open ? query : selected?.label || ""}
        onFocus={() => {
          setOpen(true);
          setQuery("");
        }}
        onChange={(e) => setQuery(e.target.value)}
      />
      {open && (
        <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded border border-gray-300 bg-white shadow">
          {filtered.length === 0 && <li className="px-2 py-1.5 text-gray-500">No matches</li>}
          {filtered.map((option) => (
            <li
              key={option.value}
              className={`cursor-pointer px-2 py-1.5 hover:bg-gray-100 ${option.value === value ? "font-semibold" : ""}`}
              onMouseDown={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
