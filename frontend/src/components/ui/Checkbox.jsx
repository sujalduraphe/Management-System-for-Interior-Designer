export default function Checkbox({ label, checked, onChange, className = "" }) {
  return (
    <label className={`inline-flex cursor-pointer items-center gap-2 select-none ${className}`}>
      <input type="checkbox" className="h-4 w-4 rounded accent-brand-600" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}
