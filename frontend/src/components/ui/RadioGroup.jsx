// options = [{ value, label }]
export default function RadioGroup({ label, name, options, value, onChange }) {
  return (
    <div>
      {label && <span className="label">{label}</span>}
      <div className="flex flex-wrap gap-4">
        {options.map((option) => (
          <label key={option.value} className="inline-flex cursor-pointer items-center gap-1">
            <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} />
            {option.label}
          </label>
        ))}
      </div>
    </div>
  );
}
