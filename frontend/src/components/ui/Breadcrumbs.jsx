import { Link } from "react-router-dom";

export default function Breadcrumbs({ items }) {
  return (
    <nav className="mb-3 flex flex-wrap items-center gap-1 text-xs text-gray-500">
      {items.map((item, index) => (
        <span key={index} className="inline-flex items-center gap-1">
          {index > 0 && <span className="text-gray-400">/</span>}
          {item.to ? (
            <Link to={item.to} className="hover:text-brand-700">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-gray-800">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
