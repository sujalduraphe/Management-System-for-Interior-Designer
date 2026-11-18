export function Loading({ label = "Loading..." }) {
  return <p className="py-16 text-center text-gray-500">{label}</p>;
}

export function ErrorMessage({ message }) {
  if (!message) return null;
  return <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700">{message}</p>;
}

export function EmptyState({ message = "Nothing here yet.", children }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded border border-dashed border-gray-300 py-14 text-center text-gray-500">
      <p>{message}</p>
      {children}
    </div>
  );
}
