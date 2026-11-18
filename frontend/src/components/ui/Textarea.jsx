export default function Textarea({ label, className = "", rows = 3, ...props }) {
  return (
    <div className={className}>
      {label && <label className="label">{label}</label>}
      <textarea className="input" rows={rows} {...props} />
    </div>
  );
}
