"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Loader2, RotateCcw, RotateCw, Trash2 } from "lucide-react";
import { openPdfJsDocument, renderPdfPage } from "@/lib/pdfjsClient";

export default function PageThumbnailGrid({
  file,
  mode, // "select" | "organise" | "delete" | "rotate"
  selectedPages,
  onToggleSelect,
  pageItems,
  onUpdatePageItems,
  pageRotations,
  onRotatePage
}) {
  const [thumbnails, setThumbnails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dragIdx, setDragIdx] = useState(null);

  useEffect(() => {
    if (!file) {
      setThumbnails([]);
      return;
    }
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const pdfDoc = await openPdfJsDocument(file);
        const total = pdfDoc.numPages;
        const nextThumbs = [];
        for (let p = 1; p <= total; p += 1) {
          if (cancelled) return;
          const rendered = await renderPdfPage(pdfDoc, p, { scale: 0.34, quality: 0.78 });
          nextThumbs.push(rendered);
          if (p % 4 === 0 || p === total) {
            setThumbnails([...nextThumbs]);
          }
        }
        if (!cancelled && onUpdatePageItems && (!pageItems || pageItems.length === 0)) {
          onUpdatePageItems(
            Array.from({ length: total }, (_, idx) => ({
              id: `p-${idx}-${Date.now()}`,
              pageIndex: idx,
              rotation: 0,
              deleted: false
            }))
          );
        }
      } catch {
        // Ignored; parent handles malformed PDFs during action
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [file]);

  if (loading && thumbnails.length === 0) {
    return (
      <div className="mx-5 mb-5 flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 py-10 text-sm font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-800/40">
        <Loader2 className="h-5 w-5 animate-spin text-rose-600" />
        Génération des miniatures...
      </div>
    );
  }

  if (thumbnails.length === 0) return null;

  const itemsToRender =
    mode === "organise" || mode === "delete"
      ? pageItems || []
      : thumbnails.map((t, idx) => ({ id: `orig-${idx}`, pageIndex: idx, rotation: pageRotations?.[idx] || 0, deleted: false }));

  const moveItem = (from, to) => {
    if (!onUpdatePageItems || from === to || to < 0 || to >= itemsToRender.length) return;
    const copy = [...itemsToRender];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    onUpdatePageItems(copy);
  };

  const rotateItem = (idx, delta) => {
    if (mode === "rotate" && onRotatePage) {
      onRotatePage(idx, delta);
      return;
    }
    if (!onUpdatePageItems) return;
    onUpdatePageItems(
      itemsToRender.map((item, i) =>
        i === idx ? { ...item, rotation: (item.rotation + delta + 360) % 360 } : item
      )
    );
  };

  const duplicateItem = (idx) => {
    if (!onUpdatePageItems) return;
    const target = itemsToRender[idx];
    const copy = [...itemsToRender];
    copy.splice(idx + 1, 0, { ...target, id: `dup-${Date.now()}-${Math.random()}` });
    onUpdatePageItems(copy);
  };

  const toggleDelete = (idx) => {
    if (!onUpdatePageItems) return;
    onUpdatePageItems(
      itemsToRender.map((item, i) => (i === idx ? { ...item, deleted: !item.deleted } : item))
    );
  };

  return (
    <div className="mx-5 mb-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/40">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
          Aperçu visuel ({thumbnails.length} page{thumbnails.length > 1 ? "s" : ""})
          {mode === "organise" && " — Glissez-déposez pour réordonner"}
          {mode === "select" && " — Cliquez pour sélectionner"}
          {mode === "delete" && " — Cliquez sur les pages à supprimer"}
        </p>
        {(mode === "organise" || mode === "delete") && onUpdatePageItems && (
          <button
            type="button"
            onClick={() =>
              onUpdatePageItems(
                thumbnails.map((_, idx) => ({ id: `reset-${idx}`, pageIndex: idx, rotation: 0, deleted: false }))
              )
            }
            className="text-xs font-bold text-rose-600 hover:underline"
          >
            Réinitialiser l'ordre
          </button>
        )}
      </div>

      <div className="grid max-h-[420px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {itemsToRender.map((item, idx) => {
          const thumb = thumbnails[item.pageIndex];
          if (!thumb) return null;
          const isSelected = mode === "select" && selectedPages?.includes(item.pageIndex);
          const isDeleted = Boolean(item.deleted);

          return (
            <div
              key={item.id}
              draggable={mode === "organise"}
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (mode === "organise" && dragIdx !== null) moveItem(dragIdx, idx);
                setDragIdx(null);
              }}
              onClick={() => {
                if (mode === "select" && onToggleSelect) onToggleSelect(item.pageIndex);
                if (mode === "delete") toggleDelete(idx);
              }}
              className={`group relative flex flex-col items-center rounded-xl border bg-white p-2 shadow-sm transition dark:bg-slate-900 ${
                mode === "select" || mode === "delete" ? "cursor-pointer" : "cursor-grab"
              } ${
                isSelected
                  ? "border-rose-500 ring-2 ring-rose-200 dark:ring-rose-900"
                  : isDeleted
                    ? "border-red-300 opacity-50"
                    : "border-slate-200 hover:border-rose-300 dark:border-slate-700"
              }`}
            >
              <div className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                <img
                  src={thumb.dataUrl}
                  alt={`Page ${item.pageIndex + 1}`}
                  style={{ transform: `rotate(${item.rotation || 0}deg)` }}
                  className="max-h-full max-w-full object-contain transition-transform"
                />
                {isSelected && (
                  <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
                {isDeleted && (
                  <span className="absolute inset-0 flex items-center justify-center bg-red-900/20 text-xs font-black uppercase text-red-700">
                    Supprimée
                  </span>
                )}
              </div>

              <div className="mt-2 flex w-full items-center justify-between px-1">
                <span className="text-[11px] font-bold text-slate-500">
                  Page {item.pageIndex + 1}
                </span>

                {(mode === "organise" || mode === "rotate") && (
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      title="Pivoter -90°"
                      onClick={(e) => { e.stopPropagation(); rotateItem(idx, -90); }}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Pivoter +90°"
                      onClick={(e) => { e.stopPropagation(); rotateItem(idx, 90); }}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                    {mode === "organise" && (
                      <>
                        <button
                          type="button"
                          title="Dupliquer"
                          onClick={(e) => { e.stopPropagation(); duplicateItem(idx); }}
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title={isDeleted ? "Restaurer" : "Supprimer"}
                          onClick={(e) => { e.stopPropagation(); toggleDelete(idx); }}
                          className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
