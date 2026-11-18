export default function SearchBar({ value, onChange, placeholder = "Search..." }) {
  return (
    <div className="w-full max-w-xs">
      <input type="search" className="input" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
