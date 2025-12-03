import React from "react";

const templates = [
  { id: "clean", name: "Clean White" },
  { id: "dark", name: "Dark Mode" },
  { id: "gradient", name: "Gradient Blue" },
];

export default function TemplateSelector({
  selected,
  onChange,
}: {
  selected: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex gap-3 p-3 border-b bg-white sticky top-0 z-20">
      {templates.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`px-4 py-2 rounded border text-sm ${
            selected === t.id
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-gray-100 border-gray-300 hover:bg-gray-200"
          }`}
        >
          {t.name}
        </button>
      ))}
    </div>
  );
}
