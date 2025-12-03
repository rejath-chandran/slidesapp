import React, { useEffect, useRef, useState } from "react";
import api from "../api/axios";

/**
 * SMOOTH, GPU-ACCELERATED SLIDE EDITOR
 * - Title, bullets, image, notes are fully draggable
 * - Drags use CSS transform: translate(...) → buttery smooth
 * - React never rerenders during drag
 * - Persists final position only
 */

type Slide = {
  title: string;
  bullets?: string[];
  notes?: string;
  imageUrl?: string;

  titlePos?: { x: number; y: number };
  bulletsPos?: { x: number; y: number };
  imagePos?: { x: number; y: number };
  notesPos?: { x: number; y: number };
};

/* -------------------------
   Debounce helper
-------------------------- */
function debounce<T extends (...args: any[]) => void>(fn: T, wait = 600) {
  let t: any;
  return (...args: Parameters<T>) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

/* -------------------------
   SUPER SMOOTH drag hook
-------------------------- */
function useSmoothDrag(initial = { x: 0, y: 0 }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const pos = useRef({ x: initial.x, y: initial.y });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    const onPointerDown = (ev: PointerEvent) => {
      dragging = true;
      offsetX = ev.clientX - pos.current.x;
      offsetY = ev.clientY - pos.current.y;
      el.setPointerCapture(ev.pointerId);
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (!dragging) return;

      pos.current.x = ev.clientX - offsetX;
      pos.current.y = ev.clientY - offsetY;

      // SMOOTH GPU transform
      el.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px)`;
    };

    const onPointerUp = (ev: PointerEvent) => {
      dragging = false;
      try { el.releasePointerCapture(ev.pointerId); } catch {}
    };

    // Initialize transform
    el.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px)`;

    el.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  return {
    ref,
    getPos: () => ({ ...pos.current }),
    setPos: (p: { x: number; y: number }) => {
      pos.current = p;
      if (ref.current) {
        ref.current.style.transform = `translate(${p.x}px, ${p.y}px)`;
      }
    },
  };
}

/* ================================================================
   COMPONENT
================================================================ */
export default function SlidePreviewEditor({
  presentationId,
  slide,
  onSlideChange,
  template = "clean",
}: {
  presentationId: string;
  slide: Slide;
  onSlideChange: (s: Slide) => void;
  template?: string;
}) {
  const slideRef = useRef<HTMLDivElement | null>(null);

  const [local, setLocal] = useState<Slide>(() => ({
    titlePos: slide.titlePos || { x: 40, y: 40 },
    bulletsPos: slide.bulletsPos || { x: 40, y: 110 },
    imagePos: slide.imagePos || { x: 560, y: 80 },
    notesPos: slide.notesPos || { x: 40, y: 380 },
    bullets: slide.bullets || [],
    title: slide.title,
    notes: slide.notes,
    imageUrl: slide.imageUrl,
  }));

  // Update local when parent gives new slide
  useEffect(() => {
    setLocal({
      titlePos: slide.titlePos || { x: 40, y: 40 },
      bulletsPos: slide.bulletsPos || { x: 40, y: 110 },
      imagePos: slide.imagePos || { x: 560, y: 80 },
      notesPos: slide.notesPos || { x: 40, y: 380 },

      bullets: slide.bullets || [],
      title: slide.title,
      notes: slide.notes,
      imageUrl: slide.imageUrl,
    });
  }, [slide]);

  // Four draggable elements
  const titleDrag = useSmoothDrag(local.titlePos!);
  const bulletsDrag = useSmoothDrag(local.bulletsPos!);
  const imageDrag = useSmoothDrag(local.imagePos!);
  const notesDrag = useSmoothDrag(local.notesPos!);

  /* -------------------------
     Save when drags end
-------------------------- */
  const persistFinal = () => {
    const updated: Slide = {
      ...local,
      titlePos: titleDrag.getPos(),
      bulletsPos: bulletsDrag.getPos(),
      imagePos: imageDrag.getPos(),
      notesPos: notesDrag.getPos(),
    };

    setLocal(updated);
    onSlideChange(updated);
  };

  /* -------------------------
     Debounced text updates
-------------------------- */
  const debouncedUpdate = useRef(
    debounce((patch: Partial<Slide>) => {
      const next = { ...local, ...patch };
      setLocal(next);
      onSlideChange(next);
    })
  ).current;

  /* -------------------------
     Template styles
-------------------------- */
  const templateStyles: any = {
    clean: "bg-white text-black",
    dark: "bg-gray-900 text-white",
    gradient: "bg-gradient-to-br from-blue-500 to-indigo-600 text-white",
    "pptx-modern": "bg-white text-black",
  };

  return (
    <div className="p-6">
      <div
        ref={slideRef}
        className={`relative mx-auto rounded-xl shadow-xl overflow-hidden ${templateStyles[template]}`}
        style={{ width: 960, height: 540 }}
      >
        {/* ------------------------- TITLE ------------------------- */}
        <div
          ref={titleDrag.ref}
          onPointerUp={persistFinal}
          style={{
            position: "absolute",
            cursor: "grab",
            zIndex: 50,
          }}
        >
          <input
            value={local.title}
            onChange={(e) => debouncedUpdate({ title: e.target.value })}
            className="text-3xl font-bold bg-transparent outline-none"
            style={{ width: 520 }}
          />
        </div>

        {/* ------------------------- BULLETS ------------------------- */}
        <div
          ref={bulletsDrag.ref}
          onPointerUp={persistFinal}
          style={{
            position: "absolute",
            cursor: "grab",
            zIndex: 40,
          }}
        >
          <textarea
            value={(local.bullets || []).join("\n")}
            onChange={(e) =>
              debouncedUpdate({
                bullets: e.target.value.split("\n"),
              })
            }
            className="bg-transparent text-lg outline-none resize-none"
            rows={6}
            style={{ width: 520 }}
          />
        </div>

        {/* ------------------------- IMAGE ------------------------- */}
        <div
          ref={imageDrag.ref}
          onPointerUp={persistFinal}
          style={{
            position: "absolute",
            cursor: "grab",
            zIndex: 30,
          }}
        >
          {local.imageUrl ? (
            <img
              src={local.imageUrl}
              style={{
                width: 320,
                height: 180,
                objectFit: "cover",
                borderRadius: 6,
              }}
            />
          ) : (
            <div
              style={{
                width: 320,
                height: 180,
                border: "1px dashed rgba(0,0,0,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#777",
              }}
            >
              No Image
            </div>
          )}
        </div>

        {/* ------------------------- NOTES ------------------------- */}
        <div
          ref={notesDrag.ref}
          onPointerUp={persistFinal}
          style={{
            position: "absolute",
            cursor: "grab",
            zIndex: 20,
          }}
        >
          <textarea
            value={local.notes || ""}
            onChange={(e) => debouncedUpdate({ notes: e.target.value })}
            className="bg-transparent text-sm outline-none resize-none"
            rows={4}
            style={{ width: 520 }}
          />
        </div>
      </div>

      {/* ------------------------- BUTTONS ------------------------- */}
      <div className="mt-4 flex gap-2">
        <button
          onClick={persistFinal}
          className="px-3 py-1 rounded bg-blue-500 text-white"
        >
          Save Position
        </button>

        <button
          onClick={() => {
            persistFinal();
            onSlideChange(local);
          }}
          className="px-3 py-1 rounded bg-gray-200"
        >
          Sync Now
        </button>
      </div>
    </div>
  );
}
