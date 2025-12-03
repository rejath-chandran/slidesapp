// import React, { useEffect, useState, useRef } from "react";
// import { useParams } from "react-router-dom";
// import api from "../api/axios";

// import SlidePreview from "../components/SlidePreview";
// import TemplateSelector from "../components/TemplateSelector";
// import { SortableSlide } from "../components/SortableSlide";

// import {
//   DndContext,
//   closestCenter,
// } from "@dnd-kit/core";
// import {
//   SortableContext,
//   verticalListSortingStrategy,
//   arrayMove,
// } from "@dnd-kit/sortable";

// import html2canvas from "html2canvas";
// import jsPDF from "jspdf";

// export default function OutlineEditor() {
//   const { id } = useParams();

//   const [presentation, setPresentation] = useState<any>(null);
//   const [selectedSlide, setSelectedSlide] = useState(0);
//   const [template, setTemplate] = useState("clean");

//   const [loadingRewrite, setLoadingRewrite] = useState(false);
//   const [loadingImage, setLoadingImage] = useState(false);

//   const previewRef = useRef<HTMLDivElement>(null);

//   /* ---------------------------------------------------------------
//      Load Presentation
//   --------------------------------------------------------------- */
//   useEffect(() => {
//     async function load() {
//       const res = await api.get(`/presentations/${id}`);
//       setPresentation(res.data.presentation);
//     }
//     load();
//   }, [id]);

//   if (!presentation) return <div className="p-6">Loading...</div>;

//   /* ---------------------------------------------------------------
//      Drag & Drop Handler
//   --------------------------------------------------------------- */
//   const handleDragEnd = async ({ active, over }) => {
//     if (!over || active.id === over.id) return;

//     const oldIndex = parseInt(active.id.replace("slide-", ""));
//     const newIndex = parseInt(over.id.replace("slide-", ""));

//     const updatedSlides = arrayMove(presentation.slides, oldIndex, newIndex);

//     setPresentation({ ...presentation, slides: updatedSlides });

//     // Persist order
//     await api.put(`/presentations/${presentation._id}`, {
//       slides: updatedSlides,
//     });
//   };

//   /* ---------------------------------------------------------------
//      Slide Change (autosave)
//   --------------------------------------------------------------- */
//   const handleSlideChange = (idx: number, updates: any) => {
//     const slides = [...presentation.slides];
//     slides[idx] = { ...slides[idx], ...updates };

//     setPresentation({ ...presentation, slides });

//     api.put(`/presentations/${presentation._id}`, { slides }).catch(() => {});
//   };

//   /* ---------------------------------------------------------------
//      AI Rewrite
//   --------------------------------------------------------------- */
//   const handleRewrite = async (mode: "rewrite" | "expand" | "shorten") => {
//     setLoadingRewrite(true);
//     try {
//       const res = await api.post(
//         `/presentations/${presentation._id}/slides/${selectedSlide}/rewrite`,
//         { mode }
//       );

//       const updatedSlide = res.data.slide;
//       const slides = [...presentation.slides];
//       slides[selectedSlide] = updatedSlide;

//       setPresentation({ ...presentation, slides });
//     } finally {
//       setLoadingRewrite(false);
//     }
//   };

//   /* ---------------------------------------------------------------
//      AI Image Generation
//   --------------------------------------------------------------- */
//   const handleGenerateImage = async () => {
//     setLoadingImage(true);
//     try {
//       const slide = presentation.slides[selectedSlide];

//       const res = await api.post(
//         `/presentations/${presentation._id}/slides/${selectedSlide}/generate-image`,
//         {
//           prompt: `${slide.title}. ${slide.bullets.join(" ")}`,
//         }
//       );

//       const updatedSlide = res.data.slide;
//       const slides = [...presentation.slides];
//       slides[selectedSlide] = updatedSlide;

//       setPresentation({ ...presentation, slides });
//     } finally {
//       setLoadingImage(false);
//     }
//   };

//   /* ---------------------------------------------------------------
//      PDF Export (client-side only)
//   --------------------------------------------------------------- */
//   const handleDownloadPdf = async () => {
//     const element = previewRef.current;
//     if (!element) return;

//     const canvas = await html2canvas(element, {
//       scale: 2,
//       useCORS: true,
//     });

//     const img = canvas.toDataURL("image/png");

//     const pdf = new jsPDF({
//       orientation: "landscape",
//       unit: "px",
//       format: [canvas.width, canvas.height],
//     });

//     pdf.addImage(img, "PNG", 0, 0, canvas.width, canvas.height);
//     pdf.save(`${presentation.title}_slide_${selectedSlide + 1}.pdf`);
//   };

//   return (
//     <div className="flex h-screen">
//       {/* ---------------------------------------------------------
//          LEFT: Slide List with Drag & Drop
//       ---------------------------------------------------------- */}
//       <div className="w-1/2 p-6 border-r overflow-auto">
//         <h2 className="text-xl font-semibold mb-4">{presentation.title}</h2>

//         <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
//           <SortableContext
//             items={presentation.slides.map((_, idx) => `slide-${idx}`)}
//             strategy={verticalListSortingStrategy}
//           >
//             {presentation.slides.map((slide, idx) => (
//               <SortableSlide
//                 key={`slide-${idx}`}
//                 id={`slide-${idx}`}
//                 slide={slide}
//                 selected={selectedSlide === idx}
//                 onSelect={() => setSelectedSlide(idx)}
//               >
//                 <input
//                   className="w-full font-bold text-lg mb-2"
//                   value={slide.title}
//                   onChange={(e) =>
//                     handleSlideChange(idx, { title: e.target.value })
//                   }
//                 />

//                 <textarea
//                   className="w-full text-sm"
//                   rows={3}
//                   value={slide.bullets.join("\n")}
//                   onChange={(e) =>
//                     handleSlideChange(idx, {
//                       bullets: e.target.value.split("\n"),
//                     })
//                   }
//                 />
//               </SortableSlide>
//             ))}
//           </SortableContext>
//         </DndContext>
//       </div>

//       {/* ---------------------------------------------------------
//          RIGHT: Slide Preview + Controls
//       ---------------------------------------------------------- */}
//       <div className="w-1/2 p-4 overflow-auto">
//         <TemplateSelector selected={template} onChange={setTemplate} />

//         <div className="flex gap-3 mt-4">
//           <button
//             onClick={() => handleRewrite("rewrite")}
//             disabled={loadingRewrite}
//             className="px-4 py-2 bg-blue-600 text-white rounded"
//           >
//             Rewrite
//           </button>

//           <button
//             onClick={() => handleRewrite("expand")}
//             disabled={loadingRewrite}
//             className="px-4 py-2 bg-green-600 text-white rounded"
//           >
//             Expand
//           </button>

//           <button
//             onClick={() => handleRewrite("shorten")}
//             disabled={loadingRewrite}
//             className="px-4 py-2 bg-yellow-500 text-white rounded"
//           >
//             Shorten
//           </button>

//           <button
//             onClick={handleGenerateImage}
//             disabled={loadingImage}
//             className="px-4 py-2 bg-purple-600 text-white rounded ml-auto"
//           >
//             AI Image
//           </button>

//           <button
//             onClick={handleDownloadPdf}
//             className="px-4 py-2 bg-red-600 text-white rounded"
//           >
//             PDF
//           </button>
//         </div>

//         <div ref={previewRef}>
//           <SlidePreview
//             slide={presentation.slides[selectedSlide]}
//             template={template}
//           />
//         </div>
//       </div>
//     </div>
//   );
// }
import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";

import SlidePreviewEditor from "../components/SlidePreview";
import TemplateSelector from "../components/TemplateSelector";
import { SortableSlide } from "../components/SortableSlide";

import {
  DndContext,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function OutlineEditor() {
  const { id } = useParams();

  const [presentation, setPresentation] = useState<any>(null);
  const [selectedSlide, setSelectedSlide] = useState(0);
  const [template, setTemplate] = useState("clean");

  const [loadingRewrite, setLoadingRewrite] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);

  /* ---------------------------------------------------------------
     Load Presentation
  --------------------------------------------------------------- */
  useEffect(() => {
    async function load() {
      const res = await api.get(`/presentations/${id}`);
      setPresentation(res.data.presentation);
    }
    load();
  }, [id]);

  if (!presentation) return <div className="p-6">Loading...</div>;

  /* ---------------------------------------------------------------
     Drag & Drop Handler (left list)
  --------------------------------------------------------------- */
  const handleDragEnd = async ({ active, over }) => {
    if (!over || active.id === over.id) return;

    const oldIndex = parseInt(String(active.id).replace("slide-", ""));
    const newIndex = parseInt(String(over.id).replace("slide-", ""));

    const updatedSlides = arrayMove(presentation.slides, oldIndex, newIndex);

    setPresentation({ ...presentation, slides: updatedSlides });

    // Persist order
    try {
      await api.put(`/presentations/${presentation._id}`, {
        slides: updatedSlides,
      });
    } catch (err) {
      console.error("Failed to persist reorder", err);
    }
  };

  /* ---------------------------------------------------------------
     Slide Change (autosave) - used by left inputs too
  --------------------------------------------------------------- */
  const handleSlideChange = async (idx: number, updates: any) => {
    const slides = [...presentation.slides];
    slides[idx] = { ...slides[idx], ...updates };

    setPresentation({ ...presentation, slides });

    try {
      await api.put(`/presentations/${presentation._id}`, { slides });
    } catch (err) {
      console.error("Autosave failed", err);
    }
  };

  /* ---------------------------------------------------------------
     Handler when SlidePreviewEditor notifies of a slide-level change
     (positions, title, bullets, notes, imageUrl)
  --------------------------------------------------------------- */
  const handleSlideEditorChange = async (updatedSlide: any) => {
    const slides = [...presentation.slides];
    slides[selectedSlide] = { ...slides[selectedSlide], ...updatedSlide };

    setPresentation({ ...presentation, slides });

    setSaving(true);
    try {
      await api.put(`/presentations/${presentation._id}`, { slides });
    } catch (err) {
      console.error("Failed to save slide editor changes", err);
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------
     AI Rewrite
  --------------------------------------------------------------- */
  const handleRewrite = async (mode: "rewrite" | "expand" | "shorten") => {
    setLoadingRewrite(true);
    try {
      const res = await api.post(
        `/presentations/${presentation._id}/slides/${selectedSlide}/rewrite`,
        { mode }
      );

      const updatedSlide = res.data.slide;
      const slides = [...presentation.slides];
      slides[selectedSlide] = updatedSlide;

      setPresentation({ ...presentation, slides });
      // Persist updated slide
      await api.put(`/presentations/${presentation._id}`, { slides });
    } catch (err) {
      console.error("Rewrite failed", err);
      alert("Rewrite failed");
    } finally {
      setLoadingRewrite(false);
    }
  };

  /* ---------------------------------------------------------------
     AI Image Generation
  --------------------------------------------------------------- */
  const handleGenerateImage = async () => {
    setLoadingImage(true);
    try {
      const slide = presentation.slides[selectedSlide];

      const res = await api.post(
        `/presentations/${presentation._id}/slides/${selectedSlide}/generate-image`,
        {
          prompt: `${slide.title}. ${slide.bullets?.join(" ") || ""}`,
        }
      );

      const updatedSlide = res.data.slide;
      const slides = [...presentation.slides];
      slides[selectedSlide] = updatedSlide;

      setPresentation({ ...presentation, slides });

      // persist new image
      await api.put(`/presentations/${presentation._id}`, { slides });
    } catch (err) {
      console.error("Image generation failed", err);
      alert("Image generation failed");
    } finally {
      setLoadingImage(false);
    }
  };

  /* ---------------------------------------------------------------
     PDF Export (client-side only)
  --------------------------------------------------------------- */
  const handleDownloadPdf = async () => {
    const element = previewRef.current;
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
      });

      const img = canvas.toDataURL("image/png");

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "px",
        format: [canvas.width, canvas.height],
      });

      pdf.addImage(img, "PNG", 0, 0, canvas.width, canvas.height);
      pdf.save(`${presentation.title}_slide_${selectedSlide + 1}.pdf`);
    } catch (err) {
      console.error("PDF export failed", err);
      alert("PDF export failed");
    }
  };

  return (
    <div className="flex h-screen">
      {/* ---------------------------------------------------------
         LEFT: Slide List with Drag & Drop
      ---------------------------------------------------------- */}
      <div className="w-1/2 p-6 border-r overflow-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">{presentation.title}</h2>
          <div className="text-sm text-gray-500">
            {saving ? "Saving..." : "Saved"}
          </div>
        </div>

        <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={presentation.slides.map((_, idx) => `slide-${idx}`)}
            strategy={verticalListSortingStrategy}
          >
            {presentation.slides.map((slide, idx) => (
              <SortableSlide
                key={`slide-${idx}`}
                id={`slide-${idx}`}
                slide={slide}
                selected={selectedSlide === idx}
                onSelect={() => setSelectedSlide(idx)}
              >
                <input
                  className="w-full font-bold text-lg mb-2"
                  value={slide.title}
                  onChange={(e) => handleSlideChange(idx, { title: e.target.value })}
                />

                <textarea
                  className="w-full text-sm"
                  rows={3}
                  value={(slide.bullets || []).join("\n")}
                  onChange={(e) =>
                    handleSlideChange(idx, {
                      bullets: e.target.value.split("\n"),
                    })
                  }
                />
              </SortableSlide>
            ))}
          </SortableContext>
        </DndContext>
      </div>

      {/* ---------------------------------------------------------
         RIGHT: Slide Preview Editor + Controls
      ---------------------------------------------------------- */}
      <div className="w-1/2 p-4 overflow-auto">
        <TemplateSelector selected={template} onChange={setTemplate} />

        <div className="flex gap-3 mt-4">
          <button
            onClick={() => handleRewrite("rewrite")}
            disabled={loadingRewrite}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Rewrite
          </button>

          <button
            onClick={() => handleRewrite("expand")}
            disabled={loadingRewrite}
            className="px-4 py-2 bg-green-600 text-white rounded"
          >
            Expand
          </button>

          <button
            onClick={() => handleRewrite("shorten")}
            disabled={loadingRewrite}
            className="px-4 py-2 bg-yellow-500 text-white rounded"
          >
            Shorten
          </button>

          <button
            onClick={handleGenerateImage}
            disabled={loadingImage}
            className="px-4 py-2 bg-purple-600 text-white rounded ml-auto"
          >
            AI Image
          </button>

          <button
            onClick={handleDownloadPdf}
            className="px-4 py-2 bg-red-600 text-white rounded"
          >
            PDF
          </button>
        </div>

        <div ref={previewRef} className="mt-4">
          <SlidePreviewEditor
            presentationId={presentation._id}
            slide={presentation.slides[selectedSlide]}
            template={template}
            onSlideChange={(updatedSlide) => handleSlideEditorChange(updatedSlide)}
          />
        </div>
      </div>
    </div>
  );
}
