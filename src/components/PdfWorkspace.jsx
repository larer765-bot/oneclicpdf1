"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eraser,
  FileText,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Wand2,
  X
} from "lucide-react";
import { TOOLS } from "@/data/tools";
import { usePdfTransfer } from "@/context/PdfTransferContext";
import {
  formatBytes,
  isImageFile,
  isPdfFile,
  processPdfTool,
  readPdfMetadata
} from "@/lib/pdfProcessors";
import PageThumbnailGrid from "@/components/workspace/PageThumbnailGrid";
import InteractivePageCanvas from "@/components/workspace/InteractivePageCanvas";
import SignaturePad from "@/components/workspace/SignaturePad";
import CompareWorkspace from "@/components/workspace/CompareWorkspace";

const DEFAULT_MD = `# Rapport Mensuel OneClicPDF

Bienvenue dans votre éditeur **Markdown / Texte vers PDF**.

## Points clés
- Traitement 100 % local dans votre navigateur
- Pagination automatique et marges ajustables
- Aucune donnée envoyée vers un serveur externe

---

Rédigez librement votre contenu ou importez un fichier .md ou .txt.`;

const DEFAULT_HTML = `<h1>Facture Pro #2026-01</h1>
<p>Émise par OneClicPDF Studio — Traitement local confidentiel.</p>
<h2>Détails de la prestation</h2>
<table>
  <tr><th>Description</th><th>Quantité</th><th>Total</th></tr>
  <tr><td>Licence Entreprise</td><td>1</td><td>290 EUR</td></tr>
  <tr><td>Support prioritaire</td><td>1</td><td>90 EUR</td></tr>
</table>
<p>Merci pour votre confiance.</p>`;

export default function PdfWorkspace({ tool }) {
  const router = useRouter();
  const { setTransferredFile, consumeTransferredFile, recordProcess } = usePdfTransfer();

  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [draggedIdx, setDraggedIdx] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  // Visual states
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [selectedPages, setSelectedPages] = useState([]);
  const [pageItems, setPageItems] = useState([]);
  const [pageRotations, setPageRotations] = useState({});

  // Split & Compression
  const [splitMode, setSplitMode] = useState("select");
  const [splitEvery, setSplitEvery] = useState(2);
  const [pageRange, setPageRange] = useState("");
  const [compressionLevel, setCompressionLevel] = useState("recommended");

  // Rotation & Crop
  const [rotation, setRotation] = useState(90);
  const [cropMargins, setCropMargins] = useState({ top: 5, right: 5, bottom: 5, left: 5 });
  const [cropApplyAll, setCropApplyAll] = useState(true);

  // Watermark
  const [watermarkType, setWatermarkType] = useState("text");
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIEL");
  const [watermarkSize, setWatermarkSize] = useState(34);
  const [watermarkOpacity, setWatermarkOpacity] = useState(28);
  const [watermarkAngle, setWatermarkAngle] = useState(35);
  const [watermarkPosition, setWatermarkPosition] = useState("center");
  const [watermarkColor, setWatermarkColor] = useState("#e11d48");
  const [watermarkMosaic, setWatermarkMosaic] = useState(false);
  const [watermarkImageFile, setWatermarkImageFile] = useState(null);
  const [watermarkImageScale, setWatermarkImageScale] = useState(30);

  // Page numbers
  const [numberPosition, setNumberPosition] = useState("bottom-center");
  const [numberFormat, setNumberFormat] = useState("Page X / Y");
  const [numberStartPage, setNumberStartPage] = useState(1);
  const [numberFontSize, setNumberFontSize] = useState(10);
  const [numberColor, setNumberColor] = useState("#334155");

  // Images to PDF & PDF to JPG & Word
  const [imagePageFormat, setImagePageFormat] = useState("a4");
  const [imageOrientation, setImageOrientation] = useState("portrait");
  const [imageMargin, setImageMargin] = useState(20);
  const [imageFit, setImageFit] = useState("contain");
  const [imageExportFormat, setImageExportFormat] = useState("jpg");
  const [imageExportDpi, setImageExportDpi] = useState(150);
  const [wordMode, setWordMode] = useState("text");

  // Markdown / HTML
  const [sourceText, setSourceText] = useState(DEFAULT_MD);
  const [sourceHtml, setSourceHtml] = useState(DEFAULT_HTML);
  const [docMargin, setDocMargin] = useState(50);
  const [docFontSize, setDocFontSize] = useState(11);

  // Sign, Annotate, Redact
  const [signatureDataUrl, setSignatureDataUrl] = useState("");
  const [signatureSizePct, setSignatureSizePct] = useState(24);
  const [signatureAllPages, setSignatureAllPages] = useState(false);
  const [signaturePlacements, setSignaturePlacements] = useState([]);

  const [annotateTool, setAnnotateTool] = useState("text");
  const [annotateText, setAnnotateText] = useState("Lu et approuvé");
  const [annotateStamp, setAnnotateStamp] = useState("APPROUVÉ");
  const [annotateColor, setAnnotateColor] = useState("#dc2626");
  const [annotateSize, setAnnotateSize] = useState(14);
  const [annotations, setAnnotations] = useState([]);
  const [redactions, setRedactions] = useState([]);

  // Metadata
  const [metadataTitle, setMetadataTitle] = useState("");
  const [metadataAuthor, setMetadataAuthor] = useState("");
  const [metadataSubject, setMetadataSubject] = useState("");
  const [metadataKeywords, setMetadataKeywords] = useState("");
  const [metadataCreator, setMetadataCreator] = useState("");
  const [wipeMetadata, setWipeMetadata] = useState(false);

  // Studio Workflow
  const [wfRotate, setWfRotate] = useState(false);
  const [wfRotateAngle, setWfRotateAngle] = useState(90);
  const [wfWatermark, setWfWatermark] = useState(true);
  const [wfPageNumbers, setWfPageNumbers] = useState(true);
  const [wfCleanMetadata, setWfCleanMetadata] = useState(true);
  const [wfCompress, setWfCompress] = useState(false);

  // Receive chained file if arriving from another tool
  useEffect(() => {
    const incoming = consumeTransferredFile();
    if (incoming && tool.accepts === "pdf" && isPdfFile(incoming)) {
      setFiles([incoming]);
    }
  }, [tool.slug]);

  useEffect(() => {
    return () => {
      if (result?.downloadUrl) URL.revokeObjectURL(result.downloadUrl);
      if (result?.extraImages) {
        result.extraImages.forEach((im) => URL.revokeObjectURL(im.url));
      }
    };
  }, [result]);

  // Auto-read metadata when a PDF is loaded in metadata/pdfa tools
  useEffect(() => {
    if ((tool.slug === "modifier-metadata" || tool.slug === "pdf-en-pdfa") && files[0]) {
      readPdfMetadata(files[0]).then((meta) => {
        setMetadataTitle(meta.title);
        setMetadataAuthor(meta.author);
        setMetadataSubject(meta.subject);
        setMetadataKeywords(meta.keywords);
        setMetadataCreator(meta.creator);
      });
    }
  }, [files, tool.slug]);

  const totalSize = useMemo(() => files.reduce((sum, f) => sum + f.size, 0), [files]);

  if (tool.slug === "comparer-pdf") {
    return <CompareWorkspace />;
  }

  const handleFiles = (incomingList) => {
    setError("");
    const additions = Array.from(incomingList || []);
    const accepted = additions.filter((file) =>
      tool.accepts === "images" ? isImageFile(file) : isPdfFile(file)
    );

    if (accepted.length !== additions.length) {
      setError(
        tool.accepts === "images"
          ? "Formats acceptés : JPG, PNG ou WebP uniquement."
          : "Sélectionnez uniquement des fichiers PDF valides."
      );
    }

    if (accepted.length === 0) return;

    setSelectedPages([]);
    setPageItems([]);
    setPageRotations({});
    setSignaturePlacements([]);
    setAnnotations([]);
    setRedactions([]);
    setActivePageIndex(0);

    setFiles((prev) => {
      if (!tool.multiple) return [accepted[0]];
      const seen = new Set(prev.map((f) => `${f.name}:${f.size}:${f.lastModified}`));
      return [...prev, ...accepted.filter((f) => !seen.has(`${f.name}:${f.size}:${f.lastModified}`))];
    });
  };

  const moveFile = (from, to) => {
    if (to < 0 || to >= files.length) return;
    setFiles((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const applyWorkflowPreset = (preset) => {
    if (preset === "candidature") {
      setWfRotate(false);
      setWfWatermark(false);
      setWfPageNumbers(true);
      setWfCleanMetadata(true);
      setWfCompress(true);
    } else if (preset === "contrat") {
      setWfRotate(false);
      setWfWatermark(true);
      setWatermarkText("CONFIDENTIEL");
      setWfPageNumbers(true);
      setWfCleanMetadata(true);
      setWfCompress(false);
    } else if (preset === "archive") {
      setWfRotate(false);
      setWfWatermark(false);
      setWfPageNumbers(false);
      setWfCleanMetadata(true);
      setWfCompress(true);
    }
  };

  const runAction = async () => {
    setProcessing(true);
    setProgress(5);
    setError("");

    try {
      const output = await processPdfTool(
        tool.slug,
        files,
        {
          splitMode,
          splitEvery,
          pageRange,
          selectedPages,
          pageItems,
          pageRotations,
          compressionLevel,
          rotation,
          cropMargins,
          cropApplyAll,
          activePageIndex,
          watermarkType,
          watermarkText,
          watermarkSize,
          watermarkOpacity,
          watermarkAngle,
          watermarkPosition,
          watermarkColor,
          watermarkMosaic,
          watermarkImageFile,
          watermarkImageScale,
          numberPosition,
          numberFormat,
          numberStartPage,
          numberFontSize,
          numberColor,
          imagePageFormat,
          imageOrientation,
          imageMargin,
          imageFit,
          imageExportFormat,
          imageExportDpi,
          wordMode,
          sourceText,
          sourceHtml,
          docMargin,
          docFontSize,
          signatureDataUrl,
          signaturePlacements,
          annotations,
          redactions,
          metadataTitle,
          metadataAuthor,
          metadataSubject,
          metadataKeywords,
          metadataCreator,
          wipeMetadata,
          wfRotate,
          wfRotateAngle,
          wfWatermark,
          wfPageNumbers,
          wfCleanMetadata,
          wfCompress
        },
        setProgress
      );

      const downloadUrl = URL.createObjectURL(output.blob);
      setResult({
        ...output,
        downloadUrl,
        size: output.blob.size
      });
      recordProcess(totalSize || output.blob.size);
    } catch (err) {
      setError(err?.message || "Une erreur est survenue lors du traitement.");
      setProgress(0);
    } finally {
      setProcessing(false);
    }
  };

  const chainToTool = (targetSlug) => {
    if (!result?.blob || result.mime !== "application/pdf") return;
    const nextFile = new File([result.blob], result.filename || "document.pdf", {
      type: "application/pdf",
      lastModified: Date.now()
    });
    setTransferredFile(nextFile);
    router.push(`/${targetSlug}`);
  };

  const resetAll = () => {
    if (result?.downloadUrl) URL.revokeObjectURL(result.downloadUrl);
    setResult(null);
    setFiles([]);
    setProgress(0);
    setError("");
    setSelectedPages([]);
    setPageItems([]);
    setPageRotations({});
    setSignaturePlacements([]);
    setAnnotations([]);
    setRedactions([]);
  };

  const copyPreviewText = async () => {
    if (!result?.previewText) return;
    await navigator.clipboard.writeText(result.previewText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const primaryFile = files[0] || null;
  const canLaunch = tool.accepts === "none" ? (tool.slug === "markdown-en-pdf" ? sourceText.trim().length > 0 : sourceHtml.trim().length > 0) : files.length > 0;

  if (result) {
    const canChainPdf = result.mime === "application/pdf";
    const chainedTools = TOOLS.filter((t) => tool.nextTools?.includes(t.slug));

    return (
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
        <div className="px-6 py-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 className="mt-4 text-2xl font-black text-slate-900 dark:text-white">
            Votre fichier est prêt
          </h2>
          <p className="mt-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
            {result.filename} · {formatBytes(result.size)}
          </p>

          {result.note && (
            <p className="mx-auto mt-2 max-w-lg rounded-xl bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {result.note}
            </p>
          )}

          {tool.slug === "compresser-pdf" && totalSize > 0 && (
            <div className="mx-auto mt-4 inline-flex items-center gap-3 rounded-2xl bg-emerald-50 px-4 py-2.5 text-xs font-black text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <span>{formatBytes(totalSize)} → {formatBytes(result.size)}</span>
              <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-white">
                {totalSize > result.size
                  ? `-${((1 - result.size / totalSize) * 100).toFixed(1)} %`
                  : "Optimal"}
              </span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={result.downloadUrl}
              download={result.filename}
              className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-8 py-4 text-sm font-black text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 dark:shadow-none"
            >
              <Download className="h-5 w-5" />
              Télécharger
            </a>
            {result.previewText && (
              <button
                type="button"
                onClick={copyPreviewText}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copié !" : "Copier le texte"}
              </button>
            )}
          </div>

          {result.previewText && (
            <pre className="mx-auto mt-6 max-h-64 max-w-3xl overflow-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
              {result.previewText.slice(0, 6000)}
            </pre>
          )}

          {result.previewRows && result.previewRows.length > 0 && (
            <div className="mx-auto mt-6 max-h-64 max-w-3xl overflow-auto rounded-2xl border border-slate-200 text-left dark:border-slate-700">
              <table className="w-full text-xs">
                <tbody>
                  {result.previewRows.map((row, rIdx) => (
                    <tr key={rIdx} className="border-b border-slate-100 dark:border-slate-800">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-1.5 text-slate-700 dark:text-slate-300">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {result.extraImages && result.extraImages.length > 1 && (
            <div className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
              {result.extraImages.slice(0, 12).map((im) => (
                <a
                  key={im.name}
                  href={im.url}
                  download={im.name}
                  className="group rounded-xl border border-slate-200 bg-slate-50 p-2 text-center hover:border-rose-400 dark:border-slate-700 dark:bg-slate-800"
                >
                  <img src={im.url} alt={im.name} className="mx-auto h-24 object-contain" />
                  <span className="mt-1.5 block truncate text-[11px] font-bold text-slate-600 group-hover:text-rose-600 dark:text-slate-300">
                    {im.name}
                  </span>
                </a>
              ))}
            </div>
          )}

          {canChainPdf && chainedTools.length > 0 && (
            <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="mb-3 flex items-center justify-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Wand2 className="h-3.5 w-3.5 text-rose-600" />
                Enchaîner en 1 clic sans re-télécharger
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {chainedTools.map((target) => (
                  <button
                    key={target.slug}
                    type="button"
                    onClick={() => chainToTool(target.slug)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:text-rose-600 hover:ring-rose-300 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700"
                  >
                    {target.name}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={resetAll}
            className="mx-auto mt-6 flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-rose-600"
          >
            <RotateCcw className="h-4 w-4" />
            Traiter un autre fichier
          </button>
        </div>

        <TrustBar />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
      {tool.accepts !== "none" ? (
        <label
          onDragEnter={(e) => { e.preventDefault(); setDragging(true); }}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
          className={`m-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
            dragging
              ? "border-rose-500 bg-rose-50 dark:bg-rose-950/30"
              : "border-slate-300 bg-slate-50/70 hover:border-rose-400 hover:bg-rose-50/40 dark:border-slate-700 dark:bg-slate-800/40"
          }`}
        >
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-lg shadow-rose-200 dark:shadow-none">
            <UploadCloud className="h-7 w-7" />
          </span>
          <span className="text-lg font-extrabold text-slate-900 dark:text-white">
            {files.length > 0 && !tool.multiple ? "Remplacer le fichier" : "Déposez vos fichiers ici"}
          </span>
          <span className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            ou cliquez pour sélectionner depuis votre appareil
          </span>
          <span className="mt-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-500 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
            {tool.accepts === "images" ? "JPG · PNG · WebP" : "PDF · Traitement 100 % local"}
          </span>
          <input
            type="file"
            multiple={Boolean(tool.multiple)}
            accept={tool.accepts === "images" ? "image/jpeg,image/png,image/webp" : ".pdf,application/pdf"}
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />
        </label>
      ) : (
        <div className="m-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
              {tool.slug === "markdown-en-pdf" ? "Éditeur Markdown / Texte" : "Éditeur HTML"}
            </label>
            <label className="cursor-pointer rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-200">
              Importer un fichier {tool.slug === "markdown-en-pdf" ? ".md / .txt" : ".html"}
              <input
                type="file"
                accept={tool.slug === "markdown-en-pdf" ? ".md,.txt,text/plain,text/markdown" : ".html,.htm,text/html"}
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const txt = await f.text();
                  if (tool.slug === "markdown-en-pdf") setSourceText(txt);
                  else setSourceHtml(txt);
                }}
              />
            </label>
          </div>
          <textarea
            rows={10}
            value={tool.slug === "markdown-en-pdf" ? sourceText : sourceHtml}
            onChange={(e) => (tool.slug === "markdown-en-pdf" ? setSourceText(e.target.value) : setSourceHtml(e.target.value))}
            className="option-input font-mono text-xs leading-6"
          />
          <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-800/40">
            <OptionField label="Marges (pt)" flush>
              <input type="number" min="20" max="100" value={docMargin} onChange={(e) => setDocMargin(Number(e.target.value))} className="option-input" />
            </OptionField>
            <OptionField label="Taille police (pt)" flush>
              <input type="number" min="8" max="18" value={docFontSize} onChange={(e) => setDocFontSize(Number(e.target.value))} className="option-input" />
            </OptionField>
          </div>
        </div>
      )}

      {files.length > 0 && (
        <div className="mx-5 mb-5 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {files.length} fichier{files.length > 1 ? "s" : ""} · {formatBytes(totalSize)}
            </p>
            <button type="button" onClick={resetAll} className="text-xs font-bold text-slate-500 hover:text-rose-600">
              Tout retirer
            </button>
          </div>

          {files.map((file, idx) => (
            <div
              key={`${file.name}-${file.lastModified}-${idx}`}
              draggable={Boolean(tool.multiple)}
              onDragStart={() => setDraggedIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (tool.multiple && draggedIdx !== null) moveFile(draggedIdx, idx);
                setDraggedIdx(null);
              }}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800/60"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/60">
                  <FileText className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-bold text-slate-800 dark:text-slate-100">{file.name}</span>
                  <span className="block text-xs text-slate-400">{formatBytes(file.size)}</span>
                </span>
              </div>
              <div className="flex items-center gap-1">
                {tool.multiple && files.length > 1 && (
                  <>
                    <button type="button" disabled={idx === 0} onClick={() => moveFile(idx, idx - 1)} className="rounded-lg px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-700">Monter</button>
                    <button type="button" disabled={idx === files.length - 1} onClick={() => moveFile(idx, idx + 1)} className="rounded-lg px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-700">Descendre</button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Visual Thumbnail Grids */}
      {primaryFile && tool.slug === "diviser-pdf" && (
        <>
          <div className="mx-5 mb-4 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-700 dark:bg-slate-800/40">
            <OptionField label="Mode de découpe" flush>
              <select value={splitMode} onChange={(e) => setSplitMode(e.target.value)} className="option-input">
                <option value="select">Extraire les pages choisies</option>
                <option value="split-each">1 PDF par page (ZIP)</option>
                <option value="split-every">Diviser toutes les N pages (ZIP)</option>
              </select>
            </OptionField>
            {splitMode === "select" && (
              <OptionField label="Ou plage manuelle" flush>
                <input value={pageRange} onChange={(e) => setPageRange(e.target.value)} placeholder="Ex : 1-3, 5" className="option-input" />
              </OptionField>
            )}
            {splitMode === "split-every" && (
              <OptionField label="Pages par fichier" flush>
                <input type="number" min="1" max="100" value={splitEvery} onChange={(e) => setSplitEvery(Number(e.target.value))} className="option-input" />
              </OptionField>
            )}
          </div>
          {splitMode === "select" && (
            <PageThumbnailGrid
              file={primaryFile}
              mode="select"
              selectedPages={selectedPages}
              onToggleSelect={(idx) =>
                setSelectedPages((prev) =>
                  prev.includes(idx) ? prev.filter((p) => p !== idx) : [...prev, idx].sort((a, b) => a - b)
                )
              }
            />
          )}
        </>
      )}

      {primaryFile && (tool.slug === "organiser-pdf" || tool.slug === "supprimer-pages-pdf") && (
        <PageThumbnailGrid
          file={primaryFile}
          mode={tool.slug === "supprimer-pages-pdf" ? "delete" : "organise"}
          pageItems={pageItems}
          onUpdatePageItems={setPageItems}
        />
      )}

      {primaryFile && tool.slug === "faire-pivoter-pdf" && (
        <>
          <OptionField label="Rotation rapide de toutes les pages">
            <div className="flex flex-wrap gap-2">
              {[90, 180, 270].map((ang) => (
                <button
                  key={ang}
                  type="button"
                  onClick={() => { setRotation(ang); setPageRotations({}); }}
                  className={`rounded-xl px-4 py-2 text-xs font-bold ${
                    rotation === ang && Object.keys(pageRotations).length === 0
                      ? "bg-rose-600 text-white"
                      : "bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700"
                  }`}
                >
                  +{ang}°
                </button>
              ))}
            </div>
          </OptionField>
          <PageThumbnailGrid
            file={primaryFile}
            mode="rotate"
            pageRotations={pageRotations}
            onRotatePage={(idx, delta) =>
              setPageRotations((prev) => ({
                ...prev,
                [idx]: (((prev[idx] ?? 0) + delta) + 360) % 360
              }))
            }
          />
        </>
      )}

      {/* Compression Options */}
      {tool.slug === "compresser-pdf" && (
        <div className="mx-5 mb-4 grid gap-3 sm:grid-cols-3">
          {[
            { id: "light", title: "Légère", desc: "Nettoyage structurel sans perte de netteté." },
            { id: "recommended", title: "Recommandée", desc: "Meilleur équilibre poids / qualité d'image." },
            { id: "extreme", title: "Extrême", desc: "Compression maximale pour pièce jointe." }
          ].map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setCompressionLevel(lvl.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                compressionLevel === lvl.id
                  ? "border-rose-500 bg-rose-50/70 ring-2 ring-rose-100 dark:bg-rose-950/30 dark:ring-rose-900"
                  : "border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/40"
              }`}
            >
              <p className="text-sm font-black text-slate-900 dark:text-white">{lvl.title}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{lvl.desc}</p>
            </button>
          ))}
        </div>
      )}

      {/* Crop Options + Visual Canvas */}
      {tool.slug === "rogner-pdf" && primaryFile && (
        <>
          <div className="mx-5 mb-4 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-5 dark:border-slate-700 dark:bg-slate-800/40">
            {[
              { key: "top", label: "Haut (%)" },
              { key: "bottom", label: "Bas (%)" },
              { key: "left", label: "Gauche (%)" },
              { key: "right", label: "Droite (%)" }
            ].map((side) => (
              <OptionField key={side.key} label={side.label} flush>
                <input
                  type="number"
                  min="0"
                  max="40"
                  value={cropMargins[side.key]}
                  onChange={(e) => setCropMargins((prev) => ({ ...prev, [side.key]: Number(e.target.value) }))}
                  className="option-input"
                />
              </OptionField>
            ))}
            <OptionField label="Portée" flush>
              <select value={cropApplyAll ? "all" : "current"} onChange={(e) => setCropApplyAll(e.target.value === "all")} className="option-input">
                <option value="all">Toutes les pages</option>
                <option value="current">Page affichée</option>
              </select>
            </OptionField>
          </div>
          <InteractivePageCanvas
            file={primaryFile}
            mode="crop"
            activePageIndex={activePageIndex}
            onChangeActivePage={setActivePageIndex}
            cropMargins={cropMargins}
          />
        </>
      )}

      {/* Watermark Options + Live Canvas */}
      {(tool.slug === "filigrane-pdf" || (tool.slug === "studio-workflow" && wfWatermark)) && (
        <div className="mx-5 mb-4 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-700 dark:bg-slate-800/40">
          {tool.slug === "filigrane-pdf" && (
            <OptionField label="Type" flush>
              <select value={watermarkType} onChange={(e) => setWatermarkType(e.target.value)} className="option-input">
                <option value="text">Texte</option>
                <option value="image">Image / Logo</option>
              </select>
            </OptionField>
          )}
          {watermarkType === "text" ? (
            <>
              <OptionField label="Texte du filigrane" flush>
                <input value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} className="option-input" />
              </OptionField>
              <OptionField label="Couleur" flush>
                <input type="color" value={watermarkColor} onChange={(e) => setWatermarkColor(e.target.value)} className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1" />
              </OptionField>
              <OptionField label="Position" flush>
                <select value={watermarkMosaic ? "mosaic" : watermarkPosition} onChange={(e) => {
                  if (e.target.value === "mosaic") setWatermarkMosaic(true);
                  else { setWatermarkMosaic(false); setWatermarkPosition(e.target.value); }
                }} className="option-input">
                  <option value="center">Centre</option>
                  <option value="top">Haut</option>
                  <option value="bottom">Bas</option>
                  <option value="mosaic">Mosaïque complète</option>
                </select>
              </OptionField>
              <OptionField label={`Taille (${watermarkSize} pt)`} flush>
                <input type="range" min="14" max="72" value={watermarkSize} onChange={(e) => setWatermarkSize(Number(e.target.value))} className="w-full accent-rose-600" />
              </OptionField>
              <OptionField label={`Angle (${watermarkAngle}°)`} flush>
                <input type="range" min="-90" max="90" value={watermarkAngle} onChange={(e) => setWatermarkAngle(Number(e.target.value))} className="w-full accent-rose-600" />
              </OptionField>
            </>
          ) : (
            <>
              <OptionField label="Importer logo (PNG/JPG)" flush>
                <input type="file" accept="image/png,image/jpeg" onChange={(e) => setWatermarkImageFile(e.target.files?.[0] || null)} className="option-input text-xs" />
              </OptionField>
              <OptionField label={`Largeur (${watermarkImageScale} %)`} flush>
                <input type="range" min="10" max="80" value={watermarkImageScale} onChange={(e) => setWatermarkImageScale(Number(e.target.value))} className="w-full accent-rose-600" />
              </OptionField>
            </>
          )}
          <OptionField label={`Opacité (${watermarkOpacity} %)`} flush>
            <input type="range" min="5" max="100" value={watermarkOpacity} onChange={(e) => setWatermarkOpacity(Number(e.target.value))} className="w-full accent-rose-600" />
          </OptionField>
        </div>
      )}

      {tool.slug === "filigrane-pdf" && primaryFile && (
        <InteractivePageCanvas
          file={primaryFile}
          mode="watermark"
          activePageIndex={activePageIndex}
          onChangeActivePage={setActivePageIndex}
          watermarkPreview={{
            type: watermarkType,
            text: watermarkText,
            color: watermarkColor,
            opacity: watermarkOpacity,
            size: watermarkSize,
            angle: watermarkAngle
          }}
        />
      )}

      {/* Page Numbers */}
      {(tool.slug === "numeros-de-pages-pdf" || (tool.slug === "studio-workflow" && wfPageNumbers)) && (
        <div className="mx-5 mb-4 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4 dark:border-slate-700 dark:bg-slate-800/40">
          <OptionField label="Position" flush>
            <select value={numberPosition} onChange={(e) => setNumberPosition(e.target.value)} className="option-input">
              <option value="bottom-center">Bas · Centre</option>
              <option value="bottom-right">Bas · Droite</option>
              <option value="bottom-left">Bas · Gauche</option>
              <option value="top-center">Haut · Centre</option>
              <option value="top-right">Haut · Droite</option>
              <option value="top-left">Haut · Gauche</option>
            </select>
          </OptionField>
          <OptionField label="Format" flush>
            <select value={numberFormat} onChange={(e) => setNumberFormat(e.target.value)} className="option-input">
              <option value="Page X / Y">Page X / Y</option>
              <option value="X / Y">X / Y</option>
              <option value="X">X</option>
              <option value="- X -">- X -</option>
            </select>
          </OptionField>
          <OptionField label="Commencer à la page" flush>
            <input type="number" min="1" max="999" value={numberStartPage} onChange={(e) => setNumberStartPage(Number(e.target.value))} className="option-input" />
          </OptionField>
          <OptionField label="Couleur" flush>
            <input type="color" value={numberColor} onChange={(e) => setNumberColor(e.target.value)} className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1" />
          </OptionField>
        </div>
      )}

      {tool.slug === "numeros-de-pages-pdf" && primaryFile && (
        <InteractivePageCanvas
          file={primaryFile}
          mode="pagenumber"
          activePageIndex={activePageIndex}
          onChangeActivePage={setActivePageIndex}
          numberPreview={{
            position: numberPosition,
            format: numberFormat,
            startPage: numberStartPage,
            color: numberColor
          }}
        />
      )}

      {/* Signature Studio */}
      {tool.slug === "signer-pdf" && (
        <div className="mx-5 mb-4 space-y-4">
          <SignaturePad value={signatureDataUrl} onChange={setSignatureDataUrl} />
          <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-800/40">
            <OptionField label={`Taille de signature (${signatureSizePct} %)`} flush>
              <input type="range" min="10" max="55" value={signatureSizePct} onChange={(e) => setSignatureSizePct(Number(e.target.value))} className="w-full accent-rose-600" />
            </OptionField>
            <OptionField label="Application" flush>
              <label className="flex items-center gap-2 pt-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                <input type="checkbox" checked={signatureAllPages} onChange={(e) => setSignatureAllPages(e.target.checked)} className="h-4 w-4 accent-rose-600" />
                Appliquer sur toutes les pages
              </label>
            </OptionField>
          </div>
          {primaryFile && (
            <InteractivePageCanvas
              file={primaryFile}
              mode="sign"
              activePageIndex={activePageIndex}
              onChangeActivePage={setActivePageIndex}
              signatureDataUrl={signatureDataUrl}
              signatureSizePct={signatureSizePct}
              signatureAllPages={signatureAllPages}
              signaturePlacements={signaturePlacements}
              onUpdateSignaturePlacements={setSignaturePlacements}
            />
          )}
        </div>
      )}

      {/* Annotate / Edit PDF */}
      {tool.slug === "modifier-pdf" && (
        <div className="mx-5 mb-4 space-y-4">
          <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4 dark:border-slate-700 dark:bg-slate-800/40">
            <OptionField label="Outil" flush>
              <select value={annotateTool} onChange={(e) => setAnnotateTool(e.target.value)} className="option-input">
                <option value="text">Texte libre</option>
                <option value="stamp">Tampon</option>
                <option value="highlight">Surlignage</option>
              </select>
            </OptionField>
            {annotateTool === "text" && (
              <OptionField label="Texte à insérer" flush>
                <input value={annotateText} onChange={(e) => setAnnotateText(e.target.value)} className="option-input" />
              </OptionField>
            )}
            {annotateTool === "stamp" && (
              <OptionField label="Tampon" flush>
                <select value={annotateStamp} onChange={(e) => setAnnotateStamp(e.target.value)} className="option-input">
                  <option value="APPROUVÉ">APPROUVÉ</option>
                  <option value="CONFIDENTIEL">CONFIDENTIEL</option>
                  <option value="URGENT">URGENT</option>
                  <option value="PAYÉ">PAYÉ</option>
                  <option value="COPIE">COPIE</option>
                </select>
              </OptionField>
            )}
            <OptionField label="Couleur" flush>
              <input type="color" value={annotateColor} onChange={(e) => setAnnotateColor(e.target.value)} className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1" />
            </OptionField>
            <OptionField label="Taille (pt)" flush>
              <input type="number" min="9" max="36" value={annotateSize} onChange={(e) => setAnnotateSize(Number(e.target.value))} className="option-input" />
            </OptionField>
          </div>
          {primaryFile && (
            <InteractivePageCanvas
              file={primaryFile}
              mode="annotate"
              activePageIndex={activePageIndex}
              onChangeActivePage={setActivePageIndex}
              annotateTool={annotateTool}
              annotateText={annotateText}
              annotateStamp={annotateStamp}
              annotateColor={annotateColor}
              annotateSize={annotateSize}
              annotations={annotations}
              onUpdateAnnotations={setAnnotations}
            />
          )}
        </div>
      )}

      {/* Redact PDF */}
      {tool.slug === "censurer-pdf" && primaryFile && (
        <InteractivePageCanvas
          file={primaryFile}
          mode="redact"
          activePageIndex={activePageIndex}
          onChangeActivePage={setActivePageIndex}
          redactions={redactions}
          onUpdateRedactions={setRedactions}
        />
      )}

      {/* Images to PDF */}
      {tool.slug === "jpg-en-pdf" && (
        <div className="mx-5 mb-4 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4 dark:border-slate-700 dark:bg-slate-800/40">
          <OptionField label="Format page" flush>
            <select value={imagePageFormat} onChange={(e) => setImagePageFormat(e.target.value)} className="option-input">
              <option value="a4">A4</option>
              <option value="letter">Lettre US</option>
              <option value="auto">Ajusté à l'image</option>
            </select>
          </OptionField>
          <OptionField label="Orientation" flush>
            <select value={imageOrientation} onChange={(e) => setImageOrientation(e.target.value)} className="option-input">
              <option value="portrait">Portrait</option>
              <option value="paysage">Paysage</option>
            </select>
          </OptionField>
          <OptionField label="Marges (pt)" flush>
            <input type="number" min="0" max="80" value={imageMargin} onChange={(e) => setImageMargin(Number(e.target.value))} className="option-input" />
          </OptionField>
          <OptionField label="Ajustement" flush>
            <select value={imageFit} onChange={(e) => setImageFit(e.target.value)} className="option-input">
              <option value="contain">Contenir</option>
              <option value="cover">Remplir</option>
            </select>
          </OptionField>
        </div>
      )}

      {/* PDF to JPG / PNG */}
      {tool.slug === "pdf-en-jpg" && (
        <div className="mx-5 mb-4 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-800/40">
          <OptionField label="Format de sortie" flush>
            <select value={imageExportFormat} onChange={(e) => setImageExportFormat(e.target.value)} className="option-input">
              <option value="jpg">JPG (Léger et universel)</option>
              <option value="png">PNG (Netteté maximale)</option>
            </select>
          </OptionField>
          <OptionField label="Résolution" flush>
            <select value={imageExportDpi} onChange={(e) => setImageExportDpi(Number(e.target.value))} className="option-input">
              <option value={72}>72 DPI (Web rapide)</option>
              <option value={150}>150 DPI (Standard recommandé)</option>
              <option value={300}>300 DPI (Haute définition impression)</option>
            </select>
          </OptionField>
        </div>
      )}

      {/* PDF to Word */}
      {tool.slug === "pdf-en-word" && (
        <div className="mx-5 mb-4 grid gap-3 sm:grid-cols-2">
          {[
            { id: "text", title: "Texte éditable (.docx)", desc: "Extrait les titres et paragraphes pour modification libre dans Word." },
            { id: "hybrid", title: "Pages illustrées + texte", desc: "Idéal pour les PDF scannés ou mises en page complexes." }
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setWordMode(m.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                wordMode === m.id
                  ? "border-rose-500 bg-rose-50/70 ring-2 ring-rose-100 dark:bg-rose-950/30 dark:ring-rose-900"
                  : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/40"
              }`}
            >
              <p className="text-sm font-black text-slate-900 dark:text-white">{m.title}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{m.desc}</p>
            </button>
          ))}
        </div>
      )}

      {/* Metadata Editor */}
      {tool.slug === "modifier-metadata" && (
        <div className="mx-5 mb-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Métadonnées du document
            </span>
            <button
              type="button"
              onClick={() => {
                setWipeMetadata(true);
                setMetadataTitle("");
                setMetadataAuthor("");
                setMetadataSubject("");
                setMetadataKeywords("");
                setMetadataCreator("");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300"
            >
              <Eraser className="h-3.5 w-3.5" />
              Tout effacer (Confidentialité)
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <OptionField label="Titre" flush><input value={metadataTitle} onChange={(e) => { setWipeMetadata(false); setMetadataTitle(e.target.value); }} className="option-input" /></OptionField>
            <OptionField label="Auteur" flush><input value={metadataAuthor} onChange={(e) => { setWipeMetadata(false); setMetadataAuthor(e.target.value); }} className="option-input" /></OptionField>
            <OptionField label="Sujet" flush><input value={metadataSubject} onChange={(e) => { setWipeMetadata(false); setMetadataSubject(e.target.value); }} className="option-input" /></OptionField>
            <OptionField label="Mots-clés (séparés par virgule)" flush><input value={metadataKeywords} onChange={(e) => { setWipeMetadata(false); setMetadataKeywords(e.target.value); }} className="option-input" /></OptionField>
          </div>
        </div>
      )}

      {/* Studio Workflow */}
      {tool.slug === "studio-workflow" && (
        <div className="mx-5 mb-4 space-y-3 rounded-2xl border border-teal-200 bg-teal-50/40 p-4 dark:border-teal-900 dark:bg-teal-950/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-teal-800 dark:text-teal-300">
              Pipeline 1-clic (Modèles rapides)
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => applyWorkflowPreset("candidature")} className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-700 ring-1 ring-slate-200 hover:text-teal-700 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700">Dossier Candidature</button>
              <button type="button" onClick={() => applyWorkflowPreset("contrat")} className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-700 ring-1 ring-slate-200 hover:text-teal-700 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700">Contrat Confidentiel</button>
              <button type="button" onClick={() => applyWorkflowPreset("archive")} className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-700 ring-1 ring-slate-200 hover:text-teal-700 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700">Archive Légère</button>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: "Rotation", state: wfRotate, set: setWfRotate },
              { label: "Filigrane", state: wfWatermark, set: setWfWatermark },
              { label: "Numéros de page", state: wfPageNumbers, set: setWfPageNumbers },
              { label: "Nettoyer métadonnées", state: wfCleanMetadata, set: setWfCleanMetadata },
              { label: "Compresser à la fin", state: wfCompress, set: setWfCompress }
            ].map((step) => (
              <label key={step.label} className="flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700">
                <input type="checkbox" checked={step.state} onChange={(e) => step.set(e.target.checked)} className="h-4 w-4 accent-teal-600" />
                {step.label}
              </label>
            ))}
          </div>
          {wfRotate && (
            <select value={wfRotateAngle} onChange={(e) => setWfRotateAngle(Number(e.target.value))} className="option-input max-w-xs">
              <option value={90}>Pivoter de 90°</option>
              <option value={180}>Pivoter de 180°</option>
              <option value={270}>Pivoter de 270°</option>
            </select>
          )}
        </div>
      )}

      {error && (
        <div className="mx-5 mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </div>
      )}

      {canLaunch && (
        <>
          {processing && (
            <div className="mx-5 mb-3">
              <div className="mb-1.5 flex justify-between text-xs font-bold text-slate-500">
                <span>Traitement local sécurisé</span>
                <span>{progress} %</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className="h-full rounded-full bg-rose-600 transition-all duration-200" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          <div className="mx-5 mb-5">
            <button
              type="button"
              onClick={runAction}
              disabled={processing}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-600 py-4 text-sm font-black text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-70 dark:shadow-none"
            >
              {processing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
              {processing ? "Traitement en cours..." : `Lancer ${tool.name}`}
            </button>
          </div>
        </>
      )}

      <TrustBar />
    </div>
  );
}

function TrustBar() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 border-t border-slate-100 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
      <span className="inline-flex items-center gap-1.5">
        <ShieldCheck className="h-4 w-4 text-emerald-600" />
        100 % local — aucun fichier envoyé sur un serveur
      </span>
      <span className="hidden sm:inline text-slate-300 dark:text-slate-600">•</span>
      <span>Gratuit, rapide et sans inscription</span>
    </div>
  );
}

function OptionField({ label, children, flush = false }) {
  return (
    <div className={flush ? "" : "mx-5 mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/40"}>
      <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
