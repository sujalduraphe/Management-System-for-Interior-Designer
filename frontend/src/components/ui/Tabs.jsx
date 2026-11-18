import { NavLink } from "react-router-dom";

// tabs = [{ to, label, end? }]
export default function Tabs({ tabs }) {
  return (
    <div className="mb-6 flex gap-1 overflow-x-auto border-b border-gray-200">
      {tabs.map(({ to, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `-mb-px border-b-2 px-3 py-2.5 font-medium whitespace-nowrap ${
              isActive ? "border-brand-600 text-brand-700" : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-800"
            }`
          }
        >
          {label}
        </NavLink>
      ))}
    </div>
  );
}
