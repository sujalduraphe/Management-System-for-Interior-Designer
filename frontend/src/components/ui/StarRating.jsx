export default function StarRating({ value = 0, onChange, label }) {
  return (
    <div>
      {label && <span className="label">{label}</span>}
      <div className="flex gap-0.5 text-lg">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!onChange}
            onClick={() => onChange?.(star)}
            className={`${star <= value ? "text-amber-500" : "text-gray-300"} ${onChange ? "cursor-pointer" : "cursor-default"}`}
          >
            ★
          </button>
        ))}
      </div>
    </div>
  );
}
