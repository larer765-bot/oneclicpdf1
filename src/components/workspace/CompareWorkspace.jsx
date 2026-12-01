"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, FileText, Loader2, UploadCloud } from "lucide-react";
import { groupItemsIntoLines, openPdfJsDocument, renderPdfPage } from "@/lib/pdfjsClient";
import { isPdfFile } from "@/lib/pdfProcessors";

export default function CompareWorkspace() {
  const [fileA, setFileA] = useState(null);
  const [fileB, setFileB] = useState(null);
  const [docA, setDocA] = useState(null);
  const [docB, setDocB] = useState(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [viewMode, setViewMode] = useState("side"); // "side" | "pixel" | "text"
  const [imgA, setImgA] = useState("");
  const [imgB, setImgB] = useState("");
  const [diffImg, setDiffImg] = useState("");
  const [diffStats, setDiffStats] = useState(null);
  const [textDiff, setTextDiff] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!fileA) { setDocA(null); return; }
    openPdfJsDocument(fileA).then(setDocA).catch(() => setDocA(null));
  }, [fileA]);

  useEffect(() => {
    if (!fileB) { setDocB(null); return; }
    openPdfJsDocument(fileB).then(setDocB).catch(() => setDocB(null));
  }, [fileB]);

  const maxPages = Math.max(docA?.numPages || 0, docB?.numPages || 0);

  useEffect(() => {
    if (!docA || !docB) return;
    let cancelled = false;

    async function computeComparison() {
      setLoading(true);
      try {
        const pNum = pageIdx + 1;
        const rA = pNum <= docA.numPages
          ? await renderPdfPage(docA, pNum, { scale: 1.0, quality: 0.9 })
          : null;
        const rB = pNum <= docB.numPages
          ? await renderPdfPage(docB, pNum, { scale: 1.0, quality: 0.9 })
          : null;

        if (cancelled) return;
        setImgA(rA?.dataUrl || "");
        setImgB(rB?.dataUrl || "");

        // Pixel diff calculation
        if (rA && rB) {
          const loadImg = (src) =>
            new Promise((resolve) => {
              const im = new Image();
              im.onload = () => resolve(im);
              im.src = src;
            });
          const [elA, elB] = await Promise.all([loadImg(rA.dataUrl), loadImg(rB.dataUrl)]);
          const w = Math.max(elA.width, elB.width);
          const h = Math.max(elA.height, elB.height);
          const cA = document.createElement("canvas");
          const cB = document.createElement("canvas");
          const cOut = document.createElement("canvas");
          cA.width = cB.width = cOut.width = w;
          cA.height = cB.height = cOut.height = h;
          const ctxA = cA.getContext("2d");
          const ctxB = cB.getContext("2d");
          const ctxOut = cOut.getContext("2d");
          ctxA.fillStyle = "#fff"; ctxA.fillRect(0, 0, w, h); ctxA.drawImage(elA, 0, 0);
          ctxB.fillStyle = "#fff"; ctxB.fillRect(0, 0, w, h); ctxB.drawImage(elB, 0, 0);
          const dA = ctxA.getImageData(0, 0, w, h).data;
          const dB = ctxB.getImageData(0, 0, w, h).data;
          const out = ctxOut.createImageData(w, h);
          let changedPixels = 0;

          for (let i = 0; i < dA.length; i += 4) {
            const delta = Math.abs(dA[i] - dB[i]) + Math.abs(dA[i + 1] - dB[i + 1]) + Math.abs(dA[i + 2] - dB[i + 2]);
            if (delta > 36) {
              changedPixels += 1;
              out.data[i] = 225;
              out.data[i + 1] = 29;
              out.data[i + 2] = 72;
              out.data[i + 3] = 255;
            } else {
              out.data[i] = Math.round(dB[i] * 0.25 + 190);
              out.data[i + 1] = Math.round(dB[i + 1] * 0.25 + 190);
              out.data[i + 2] = Math.round(dB[i + 2] * 0.25 + 190);
              out.data[i + 3] = 255;
            }
          }
          ctxOut.putImageData(out, 0, 0);
          if (!cancelled) {
            setDiffImg(cOut.toDataURL("image/png"));
            setDiffStats(((changedPixels / (w * h)) * 100).toFixed(2));
          }
        } else {
          setDiffImg("");
          setDiffStats("100");
        }

        // Text diff calculation
        const getLines = async (doc, pageNumber) => {
          if (pageNumber > doc.numPages) return [];
          const p = await doc.getPage(pageNumber);
          const tc = await p.getTextContent();
          const items = tc.items
            .filter((it) => it.str && it.str.trim())
            .map((it) => ({ text: it.str, x: it.transform[4], y: it.transform[5], height: 10 }));
          return groupItemsIntoLines(items).map((l) => l.text);
        };
        const [linesA, linesB] = await Promise.all([getLines(docA, pNum), getLines(docB, pNum)]);
        const setA = new Set(linesA);
        const setB = new Set(linesB);
        const diffs = [];
        linesA.forEach((l) => {
          if (!setB.has(l)) diffs.push({ type: "removed", text: l });
          else diffs.push({ type: "same", text: l });
        });
        linesB.forEach((l) => {
          if (!setA.has(l)) diffs.push({ type: "added", text: l });
        });
        if (!cancelled) setTextDiff(diffs);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    computeComparison();
    return () => { cancelled = true; };
  }, [docA, docB, pageIdx]);

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
      <div className="grid gap-4 md:grid-cols-2">
        {[
          { label: "Document A (Original)", file: fileA, setFile: setFileA },
          { label: "Document B (Modifié)", file: fileB, setFile: setFileB }
        ].map((slot) => (
          <label
            key={slot.label}
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-rose-400 dark:border-slate-700 dark:bg-slate-800/50"
          >
            {slot.file ? (
              <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-rose-600" />
                <div className="text-left">
                  <p className="text-xs font-black uppercase text-slate-400">{slot.label}</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{slot.file.name}</p>
                </div>
              </div>
            ) : (
              <>
                <UploadCloud className="mb-2 h-7 w-7 text-rose-600" />
                <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{slot.label}</span>
                <span className="mt-1 text-xs text-slate-500">Cliquez pour importer un PDF</span>
              </>
            )}
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f && isPdfFile(f)) {
                  setPageIdx(0);
                  slot.setFile(f);
                }
              }}
            />
          </label>
        ))}
      </div>

      {docA && docB && (
        <div className="mt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "side", label: "Côte à côte" },
                { id: "pixel", label: `Différence visuelle${diffStats !== null ? ` (${diffStats}%)` : ""}` },
                { id: "text", label: "Différence texte" }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setViewMode(m.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    viewMode === m.id
                      ? "bg-rose-600 text-white"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pageIdx <= 0}
                onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                className="rounded-lg bg-white p-1.5 ring-1 ring-slate-200 disabled:opacity-30 dark:bg-slate-900 dark:ring-slate-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-bold">Page {pageIdx + 1} / {maxPages}</span>
              <button
                type="button"
                disabled={pageIdx >= maxPages - 1}
                onClick={() => setPageIdx((p) => Math.min(maxPages - 1, p + 1))}
                className="rounded-lg bg-white p-1.5 ring-1 ring-slate-200 disabled:opacity-30 dark:bg-slate-900 dark:ring-slate-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex h-64 items-center justify-center gap-2 text-sm font-bold text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-rose-600" /> Analyse comparative...
            </div>
          ) : (
            <>
              {viewMode === "side" && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-700 dark:bg-slate-950">
                    <p className="mb-2 text-xs font-bold text-slate-500">Original (A)</p>
                    {imgA ? <img src={imgA} alt="Page A" className="w-full rounded-lg bg-white shadow" /> : <p className="py-12 text-center text-xs text-slate-400">Page absente dans A</p>}
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-700 dark:bg-slate-950">
                    <p className="mb-2 text-xs font-bold text-slate-500">Modifié (B)</p>
                    {imgB ? <img src={imgB} alt="Page B" className="w-full rounded-lg bg-white shadow" /> : <p className="py-12 text-center text-xs text-slate-400">Page absente dans B</p>}
                  </div>
                </div>
              )}

              {viewMode === "pixel" && (
                <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-100 p-4 dark:border-slate-700 dark:bg-slate-950">
                  <p className="mb-3 text-xs font-bold text-slate-600 dark:text-slate-300">
                    Les zones modifiées entre A et B apparaissent en rouge vif ({diffStats} % de différence).
                  </p>
                  {diffImg && <img src={diffImg} alt="Différence visuelle" className="max-w-xl w-full rounded-xl bg-white shadow-lg" />}
                </div>
              )}

              {viewMode === "text" && (
                <div className="max-h-96 space-y-1.5 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs dark:border-slate-700 dark:bg-slate-950">
                  {textDiff.length === 0 ? (
                    <p className="text-slate-400">Aucun texte sélectionnable détecté sur cette page.</p>
                  ) : (
                    textDiff.map((line, idx) => (
                      <div
                        key={idx}
                        className={`rounded px-2.5 py-1 ${
                          line.type === "added"
                            ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
                            : line.type === "removed"
                              ? "bg-rose-100 text-rose-900 line-through dark:bg-rose-950 dark:text-rose-200"
                              : "text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {line.type === "added" ? "+ " : line.type === "removed" ? "- " : "  "}
                        {line.text}
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
