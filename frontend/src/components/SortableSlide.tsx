import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export function SortableSlide({
  id,
  slide,
  selected,
  onSelect,
  children,
}: {
  id: string;
  slide: any;
  selected: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`border rounded-lg p-3 mb-3 bg-white flex gap-3 ${
        selected ? "border-blue-500 shadow-lg" : "border-gray-300"
      }`}
    >
      {/* Drag handle */}
      <div
        {...listeners}
        {...attributes}
        className="cursor-grab text-gray-400 hover:text-gray-600 select-none px-2"
      >
        ☰
      </div>

      {/* Clickable content */}
      <div className="flex-1 cursor-pointer" onClick={onSelect}>
        {children}
      </div>
    </div>
  );
}
