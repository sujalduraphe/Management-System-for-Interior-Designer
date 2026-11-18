import { useRef, useState } from "react";

export default function FileDrop({ onFiles, accept = "image/*", multiple = false, label = "Drop files here or click to browse" }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handle = (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length) onFiles(files);
  };

  return (
    <div
      onClick={() => inputRef.current.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handle(e.dataTransfer.files);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded border-2 border-dashed px-4 py-5 text-center ${
        dragging ? "border-brand-400 bg-brand-50 text-brand-700" : "border-gray-300 text-gray-600 hover:border-brand-300 hover:bg-gray-50"
      }`}
    >
      <span className="font-medium">{label}</span>
      <span className="text-xs text-gray-400">Max 5 MB per file</span>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
