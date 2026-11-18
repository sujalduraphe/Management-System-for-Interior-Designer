import { useState } from "react";

export default function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="overflow-hidden rounded border border-gray-200 bg-white">
      <button type="button" className="flex w-full items-center justify-between px-5 py-3.5 text-left font-semibold text-gray-900 hover:bg-gray-50" onClick={() => setOpen(!open)}>
        {title}
        <span className="text-gray-400">{open ? "−" : "+"}</span>
      </button>
      {open && <div className="border-t border-gray-100 px-5 py-4">{children}</div>}
    </div>
  );
}
