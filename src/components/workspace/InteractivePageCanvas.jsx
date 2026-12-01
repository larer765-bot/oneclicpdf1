"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, Trash2 } from "lucide-react";
import { openPdfJsDocument, renderPdfPage } from "@/lib/pdfjsClient";

export default function InteractivePageCanvas({
  file,
  mode, // "crop" | "watermark" | "pagenumber" | "sign" | "annotate" | "redact"
  activePageIndex,
  onChangeActivePage,
  // crop
  cropMargins,
  // watermark
  watermarkPreview,
  // pagenumber
  numberPreview,
  // sign
  signatureDataUrl,
  signatureSizePct = 24,
  signatureAllPages = false,
  signaturePlacements = [],
  onUpdateSignaturePlacements,
  // annotate
  annotateTool = "text",
  annotateText = "Note importante",
  annotateStamp = "APPROUVÉ",
  annotateColor = "#dc2626",
  annotateSize = 14,
  annotations = [],
  onUpdateAnnotations,
  // redact
  redactions = [],
  onUpdateRedactions
}) {
  const [pdfDoc, setPdfDoc] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [rendered, setRendered] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragRect, setDragRect] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!file) {
      setPdfDoc(null);
      setPageCount(0);
      setRendered(null);
      return;
    }
    let cancelled = false;
    async function init() {
      setLoading(true);
      try {
        const doc = await openPdfJsDocument(file);
        if (cancelled) return;
        setPdfDoc(doc);
        setPageCount(doc.numPages);
        if (activePageIndex >= doc.numPages) {
          onChangeActivePage(0);
        }
      } catch {
        // Handled by main runAction
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    init();
    return () => { cancelled = true; };
  }, [file]);

  useEffect(() => {
    if (!pdfDoc) return;
    let cancelled = false;
    async function renderCurrent() {
      setLoading(true);
      try {
        const pageNum = Math.min(pdfDoc.numPages, Math.max(1, activePageIndex + 1));
        const res = await renderPdfPage(pdfDoc, pageNum, { scale: 1.25, quality: 0.88 });
        if (!cancelled) setRendered(res);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    renderCurrent();
    return () => { cancelled = true; };
  }, [pdfDoc, activePageIndex]);

  const getRelativePoint = (event) => {
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    return { x, y };
  };

  const handleMouseDown = (event) => {
    if (!containerRef.current) return;
    const pt = getRelativePoint(event);

    if (mode === "redact") {
      setDragRect({ startX: pt.x, startY: pt.y, currX: pt.x, currY: pt.y });
      return;
    }

    if (mode === "sign" && signatureDataUrl && onUpdateSignaturePlacements) {
      const wPct = signatureSizePct / 100;
      const xPct = Math.max(0, Math.min(1 - wPct, pt.x - wPct / 2));
      const yPct = Math.max(0, Math.min(0.92, pt.y - 0.04));
      onUpdateSignaturePlacements([
        {
          id: `sig-${Date.now()}`,
          pageIndex: activePageIndex,
          xPct,
          yPct,
          wPct,
          allPages: signatureAllPages
        }
      ]);
      return;
    }

    if (mode === "annotate" && onUpdateAnnotations) {
      if (annotateTool === "highlight") {
        onUpdateAnnotations([
          ...annotations,
          {
            id: `ann-${Date.now()}`,
            kind: "highlight",
            pageIndex: activePageIndex,
            xPct: Math.max(0, pt.x - 0.12),
            yPct: Math.max(0, pt.y - 0.02),
            wPct: 0.24,
            hPct: 0.04,
            color: annotateColor
          }
        ]);
      } else if (annotateTool === "stamp") {
        onUpdateAnnotations([
          ...annotations,
          {
            id: `ann-${Date.now()}`,
            kind: "stamp",
            pageIndex: activePageIndex,
            xPct: Math.max(0, pt.x - 0.08),
            yPct: Math.max(0, pt.y - 0.025),
            text: annotateStamp,
            color: annotateColor,
            size: annotateSize
          }
        ]);
      } else {
        if (!annotateText.trim()) return;
        onUpdateAnnotations([
          ...annotations,
          {
            id: `ann-${Date.now()}`,
            kind: "text",
            pageIndex: activePageIndex,
            xPct: pt.x,
            yPct: pt.y,
            text: annotateText,
            color: annotateColor,
            size: annotateSize
          }
        ]);
      }
    }
  };

  const handleMouseMove = (event) => {
    if (mode !== "redact" || !dragRect || !containerRef.current) return;
    const pt = getRelativePoint(event);
    setDragRect((prev) => (prev ? { ...prev, currX: pt.x, currY: pt.y } : null));
  };

  const handleMouseUp = () => {
    if (mode !== "redact" || !dragRect) return;
    const xPct = Math.min(dragRect.startX, dragRect.currX);
    const yPct = Math.min(dragRect.startY, dragRect.currY);
    const wPct = Math.abs(dragRect.currX - dragRect.startX);
    const hPct = Math.abs(dragRect.currY - dragRect.startY);
    setDragRect(null);

    if (wPct > 0.015 && hPct > 0.01 && onUpdateRedactions) {
      onUpdateRedactions([
        ...redactions,
        { id: `red-${Date.now()}`, pageIndex: activePageIndex, xPct, yPct, wPct, hPct }
      ]);
    }
  };

  if (!file) return null;

  const currentRedactions = redactions.filter((r) => r.pageIndex === activePageIndex);
  const currentAnnotations = annotations.filter((a) => a.pageIndex === activePageIndex);
  const currentSigs = signaturePlacements.filter((s) => s.allPages || s.pageIndex === activePageIndex);

  return (
    <div className="mx-5 mb-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/40">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
          {mode === "redact" && "Glissez sur le document pour tracer des zones noires de censure"}
          {mode === "sign" && "Cliquez sur la page pour placer votre signature"}
          {mode === "annotate" && "Cliquez sur la page pour insérer votre annotation"}
          {mode === "crop" && "Aperçu en direct de la zone conservée (en clair)"}
          {(mode === "watermark" || mode === "pagenumber") && "Aperçu en direct du rendu sur la page"}
        </div>

        {pageCount > 1 && (
          <div className="flex items-center gap-2 rounded-xl bg-white px-2 py-1 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
            <button
              type="button"
              disabled={activePageIndex <= 0}
              onClick={() => onChangeActivePage(Math.max(0, activePageIndex - 1))}
              className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-300"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Page {activePageIndex + 1} / {pageCount}
            </span>
            <button
              type="button"
              disabled={activePageIndex >= pageCount - 1}
              onClick={() => onChangeActivePage(Math.min(pageCount - 1, activePageIndex + 1))}
              className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-300"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {loading && !rendered ? (
        <div className="flex h-72 items-center justify-center gap-2 text-sm font-bold text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-rose-600" /> Chargement de l'aperçu...
        </div>
      ) : rendered ? (
        <div className="flex justify-center overflow-auto rounded-xl bg-slate-200/70 p-4 dark:bg-slate-950/60">
          <div
            ref={containerRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className={`relative select-none overflow-hidden bg-white shadow-xl ${
              mode === "redact" || mode === "sign" || mode === "annotate" ? "cursor-crosshair" : ""
            }`}
            style={{ maxWidth: "560px", width: "100%" }}
          >
            <img src={rendered.dataUrl} alt="Aperçu PDF" className="block w-full pointer-events-none" />

            {mode === "crop" && cropMargins && (
              <>
                <div className="pointer-events-none absolute inset-x-0 top-0 bg-rose-900/35" style={{ height: `${cropMargins.top}%` }} />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-rose-900/35" style={{ height: `${cropMargins.bottom}%` }} />
                <div className="pointer-events-none absolute left-0 bg-rose-900/35" style={{ top: `${cropMargins.top}%`, bottom: `${cropMargins.bottom}%`, width: `${cropMargins.left}%` }} />
                <div className="pointer-events-none absolute right-0 bg-rose-900/35" style={{ top: `${cropMargins.top}%`, bottom: `${cropMargins.bottom}%`, width: `${cropMargins.right}%` }} />
                <div
                  className="pointer-events-none absolute border-2 border-dashed border-rose-600"
                  style={{
                    top: `${cropMargins.top}%`,
                    bottom: `${cropMargins.bottom}%`,
                    left: `${cropMargins.left}%`,
                    right: `${cropMargins.right}%`
                  }}
                />
              </>
            )}

            {mode === "watermark" && watermarkPreview && watermarkPreview.type === "text" && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
                <span
                  style={{
                    color: watermarkPreview.color,
                    opacity: watermarkPreview.opacity / 100,
                    fontSize: `${Math.max(12, watermarkPreview.size * 0.72)}px`,
                    transform: `rotate(${-watermarkPreview.angle}deg)`
                  }}
                  className="font-black whitespace-nowrap"
                >
                  {watermarkPreview.text || "OneClicPDF"}
                </span>
              </div>
            )}

            {mode === "pagenumber" && numberPreview && (
              <div
                className="pointer-events-none absolute px-3 py-1.5 text-xs font-bold"
                style={{
                  color: numberPreview.color,
                  top: numberPreview.position.startsWith("top") ? "8px" : "auto",
                  bottom: numberPreview.position.startsWith("bottom") ? "8px" : "auto",
                  left: numberPreview.position.endsWith("left")
                    ? "12px"
                    : numberPreview.position.endsWith("center")
                      ? "50%"
                      : "auto",
                  right: numberPreview.position.endsWith("right") ? "12px" : "auto",
                  transform: numberPreview.position.endsWith("center") ? "translateX(-50%)" : "none"
                }}
              >
                {activePageIndex + 1 >= numberPreview.startPage
                  ? numberPreview.format
                      .replace(/X/g, String(activePageIndex + 1))
                      .replace(/Y/g, String(pageCount || 1))
                  : ""}
              </div>
            )}

            {mode === "sign" &&
              signatureDataUrl &&
              currentSigs.map((sig) => (
                <img
                  key={sig.id}
                  src={signatureDataUrl}
                  alt="Signature placée"
                  className="pointer-events-none absolute drop-shadow"
                  style={{
                    left: `${sig.xPct * 100}%`,
                    top: `${sig.yPct * 100}%`,
                    width: `${sig.wPct * 100}%`
                  }}
                />
              ))}

            {mode === "annotate" &&
              currentAnnotations.map((ann) => (
                <div
                  key={ann.id}
                  className="pointer-events-none absolute"
                  style={{
                    left: `${ann.xPct * 100}%`,
                    top: `${ann.yPct * 100}%`,
                    width: ann.kind === "highlight" ? `${ann.wPct * 100}%` : "auto",
                    height: ann.kind === "highlight" ? `${ann.hPct * 100}%` : "auto",
                    backgroundColor: ann.kind === "highlight" ? ann.color : "transparent",
                    opacity: ann.kind === "highlight" ? 0.42 : 1,
                    color: ann.color,
                    border: ann.kind === "stamp" ? `2px solid ${ann.color}` : "none",
                    padding: ann.kind === "stamp" ? "2px 6px" : "0",
                    fontSize: `${Math.max(10, (ann.size || 13) * 0.78)}px`,
                    fontWeight: ann.kind === "stamp" ? 800 : 600
                  }}
                >
                  {ann.kind !== "highlight" ? ann.text : null}
                </div>
              ))}

            {mode === "redact" &&
              currentRedactions.map((box) => (
                <div
                  key={box.id}
                  className="group absolute bg-black"
                  style={{
                    left: `${box.xPct * 100}%`,
                    top: `${box.yPct * 100}%`,
                    width: `${box.wPct * 100}%`,
                    height: `${box.hPct * 100}%`
                  }}
                >
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateRedactions(redactions.filter((item) => item.id !== box.id));
                    }}
                    className="hidden group-hover:flex absolute -right-2 -top-2 h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white shadow"
                    title="Supprimer cette censure"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}

            {mode === "redact" && dragRect && (
              <div
                className="pointer-events-none absolute border-2 border-rose-500 bg-black/80"
                style={{
                  left: `${Math.min(dragRect.startX, dragRect.currX) * 100}%`,
                  top: `${Math.min(dragRect.startY, dragRect.currY) * 100}%`,
                  width: `${Math.abs(dragRect.currX - dragRect.startX) * 100}%`,
                  height: `${Math.abs(dragRect.currY - dragRect.startY) * 100}%`
                }}
              />
            )}
          </div>
        </div>
      ) : null}

      {mode === "annotate" && annotations.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {annotations.map((ann, i) => (
            <span
              key={ann.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700"
            >
              P.{ann.pageIndex + 1} · {ann.kind === "highlight" ? "Surlignage" : ann.text}
              <button
                type="button"
                onClick={() => onUpdateAnnotations(annotations.filter((_, idx) => idx !== i))}
                className="text-rose-600 hover:text-rose-800"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {mode === "redact" && redactions.length > 0 && (
        <div className="mt-3 flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
          <span>{redactions.length} zone(s) marquée(s) pour censure définitive</span>
          <button
            type="button"
            onClick={() => onUpdateRedactions([])}
            className="text-rose-600 hover:underline"
          >
            Tout effacer
          </button>
        </div>
      )}
    </div>
  );
}
