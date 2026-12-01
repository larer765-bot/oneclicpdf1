import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import JSZip from "jszip";
import {
  extractPdfPagesContent,
  groupItemsIntoLines,
  openPdfJsDocument,
  renderPdfPageBlob
} from "@/lib/pdfjsClient";
import { buildDocxFromPages } from "@/lib/docxBuilder";

export function isPdfFile(file) {
  if (!file) return false;
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

export function isImageFile(file) {
  if (!file) return false;
  const typeOk = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  const extOk = /\.(jpe?g|png|webp)$/i.test(file.name);
  return typeOk || extOk;
}

export function formatBytes(bytes) {
  if (bytes === null || bytes === undefined) return "0 o";
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

export function sanitizeWinAnsi(text) {
  return String(text || "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x20-\x7E\xA0-\xFF\u20AC\u0152\u0153]/g, " ");
}

export function hexToRgbColor(hex) {
  const clean = String(hex || "#e11d48").replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return rgb(0.88, 0.11, 0.28);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

export function parsePageSelection(range, pageCount) {
  const indexes = [];
  const seen = new Set();
  const parts = String(range || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return Array.from({ length: pageCount }, (_, i) => i);
  }

  for (const part of parts) {
    if (/^\d+$/.test(part)) {
      const pageNum = Number(part);
      if (pageNum < 1 || pageNum > pageCount) {
        throw new Error(`La page ${pageNum} n'existe pas (document de ${pageCount} pages).`);
      }
      if (!seen.has(pageNum - 1)) {
        seen.add(pageNum - 1);
        indexes.push(pageNum - 1);
      }
      continue;
    }

    const match = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (!match) {
      throw new Error("Format de plage invalide. Utilisez par exemple : 1-3, 5.");
    }
    const start = Number(match[1]);
    const end = Number(match[2]);
    if (start < 1 || end < start || end > pageCount) {
      throw new Error(`Les pages doivent être comprises entre 1 et ${pageCount}.`);
    }
    for (let p = start; p <= end; p += 1) {
      if (!seen.has(p - 1)) {
        seen.add(p - 1);
        indexes.push(p - 1);
      }
    }
  }

  if (indexes.length === 0) {
    throw new Error("Aucune page valide sélectionnée.");
  }
  return indexes;
}

export async function readPdfMetadata(file) {
  try {
    const bytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
    return {
      title: pdf.getTitle() || "",
      author: pdf.getAuthor() || "",
      subject: pdf.getSubject() || "",
      keywords: pdf.getKeywords() || "",
      creator: pdf.getCreator() || "",
      producer: pdf.getProducer() || "",
      pageCount: pdf.getPageCount()
    };
  } catch {
    return { title: "", author: "", subject: "", keywords: "", creator: "", producer: "", pageCount: 0 };
  }
}

async function embedImageFile(pdf, file) {
  const bytes = await file.arrayBuffer();
  const isPng = file.type === "image/png" || /\.png$/i.test(file.name);
  const isWebp = file.type === "image/webp" || /\.webp$/i.test(file.name);
  if (isPng) return pdf.embedPng(bytes);
  if (isWebp) {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext("2d").drawImage(bitmap, 0, 0);
    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    return pdf.embedPng(await pngBlob.arrayBuffer());
  }
  return pdf.embedJpg(bytes);
}

async function dataUrlToBytes(dataUrl) {
  const res = await fetch(dataUrl);
  return new Uint8Array(await res.arrayBuffer());
}

function applyWatermarkToPages(pages, font, opts) {
  const text = sanitizeWinAnsi(opts.watermarkText || "OneClicPDF");
  const size = Number(opts.watermarkSize || 32);
  const opacity = Math.max(0.05, Math.min(1, Number(opts.watermarkOpacity || 25) / 100));
  const angle = Number(opts.watermarkAngle ?? 35);
  const color = hexToRgbColor(opts.watermarkColor || "#e11d48");
  const position = opts.watermarkPosition || "center";
  const mosaic = Boolean(opts.watermarkMosaic);

  pages.forEach((page) => {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, size);

    if (mosaic) {
      const stepX = Math.max(160, textWidth + 70);
      const stepY = Math.max(120, size * 3.2);
      for (let y = 40; y < height - 20; y += stepY) {
        for (let x = 20; x < width - 20; x += stepX) {
          page.drawText(text, { x, y, size, font, color, opacity, rotate: degrees(angle) });
        }
      }
      return;
    }

    let x = width / 2 - textWidth / 2;
    let y = height / 2;
    if (position === "top") y = height - 70;
    else if (position === "bottom") y = 55;
    else if (position === "top-left") { x = 45; y = height - 70; }
    else if (position === "bottom-right") { x = Math.max(40, width - textWidth - 45); y = 55; }

    page.drawText(text, {
      x: Math.max(20, x),
      y,
      size,
      font,
      color,
      opacity,
      rotate: degrees(angle)
    });
  });
}

function applyPageNumbersToPages(pages, font, opts) {
  const pos = opts.numberPosition || "bottom-center";
  const format = opts.numberFormat || "Page X / Y";
  const startFrom = Math.max(1, Number(opts.numberStartPage || 1));
  const size = Math.max(8, Math.min(20, Number(opts.numberFontSize || 10)));
  const color = hexToRgbColor(opts.numberColor || "#334155");

  pages.forEach((page, index) => {
    const pageNum = index + 1;
    if (pageNum < startFrom) return;
    const text = sanitizeWinAnsi(
      format.replace(/X/g, String(pageNum)).replace(/Y/g, String(pages.length))
    );
    const textWidth = font.widthOfTextAtSize(text, size);
    const { width, height } = page.getSize();
    const isTop = pos.startsWith("top");
    const y = isTop ? height - 28 : 22;

    let x = (width - textWidth) / 2;
    if (pos.endsWith("left")) x = 32;
    else if (pos.endsWith("right")) x = Math.max(32, width - textWidth - 32);

    page.drawText(text, { x, y, size, font, color });
  });
}

async function buildTextPdfFromBlocks(blocks, { title = "", margin = 52, baseFontSize = 11 } = {}) {
  const pdf = await PDFDocument.create();
  if (title) pdf.setTitle(title);
  const regularFont = await pdf.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const maxWidth = pageWidth - margin * 2;
  let page = pdf.addPage([pageWidth, pageHeight]);
  let cursorY = pageHeight - margin;

  const ensureSpace = (needed) => {
    if (cursorY - needed < margin) {
      page = pdf.addPage([pageWidth, pageHeight]);
      cursorY = pageHeight - margin;
    }
  };

  for (const block of blocks) {
    if (block.type === "hr") {
      ensureSpace(18);
      page.drawLine({
        start: { x: margin, y: cursorY - 6 },
        end: { x: pageWidth - margin, y: cursorY - 6 },
        thickness: 0.75,
        color: rgb(0.82, 0.85, 0.9)
      });
      cursorY -= 18;
      continue;
    }

    const fontSize =
      block.type === "h1" ? baseFontSize + 8 :
      block.type === "h2" ? baseFontSize + 5 :
      block.type === "h3" ? baseFontSize + 2.5 :
      baseFontSize;
    const lineHeight = fontSize * 1.45;
    const font = block.type.startsWith("h") || block.bold ? boldFont : regularFont;
    const indent = block.type === "li" ? 16 : 0;
    const prefix = block.type === "li" ? "• " : "";
    const text = sanitizeWinAnsi(`${prefix}${block.text || ""}`);

    if (!text.trim()) {
      cursorY -= lineHeight * 0.6;
      continue;
    }

    const words = text.split(/\s+/);
    const lines = [];
    let currentLine = "";

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth - indent) {
        currentLine = candidate;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);

    if (block.type.startsWith("h")) {
      cursorY -= 6;
    }

    for (const line of lines) {
      ensureSpace(lineHeight);
      page.drawText(line, {
        x: margin + indent,
        y: cursorY,
        size: fontSize,
        font,
        color: block.type.startsWith("h") ? rgb(0.06, 0.09, 0.16) : rgb(0.2, 0.25, 0.33)
      });
      cursorY -= lineHeight;
    }

    cursorY -= block.type.startsWith("h") ? 6 : 4;
  }

  const bytes = await pdf.save({ useObjectStreams: true });
  return new Blob([bytes], { type: "application/pdf" });
}

function parseMarkdownToBlocks(markdown) {
  const rawLines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  for (const raw of rawLines) {
    const line = raw.trim();
    if (!line) {
      blocks.push({ type: "p", text: "" });
    } else if (/^---+$/.test(line)) {
      blocks.push({ type: "hr" });
    } else if (line.startsWith("### ")) {
      blocks.push({ type: "h3", text: line.slice(4) });
    } else if (line.startsWith("## ")) {
      blocks.push({ type: "h2", text: line.slice(3) });
    } else if (line.startsWith("# ")) {
      blocks.push({ type: "h1", text: line.slice(2) });
    } else if (/^[-*]\s+/.test(line)) {
      blocks.push({ type: "li", text: line.replace(/^[-*]\s+/, "") });
    } else {
      blocks.push({ type: "p", text: line.replace(/\*\*(.*?)\*\*/g, "$1").replace(/`(.*?)`/g, "$1") });
    }
  }
  return blocks;
}

function parseHtmlToBlocks(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html || "<p></p>", "text/html");
  const blocks = [];

  const walk = (node) => {
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === "script" || tag === "style") return;

    if (tag === "h1" || tag === "h2" || tag === "h3") {
      blocks.push({ type: tag, text: node.textContent.trim() });
    } else if (tag === "li") {
      blocks.push({ type: "li", text: node.textContent.trim() });
    } else if (tag === "hr") {
      blocks.push({ type: "hr" });
    } else if (tag === "p" || tag === "blockquote" || tag === "pre") {
      blocks.push({ type: "p", text: node.textContent.trim() });
    } else if (tag === "tr") {
      const cells = Array.from(node.querySelectorAll("th, td")).map((c) => c.textContent.trim());
      if (cells.length > 0) blocks.push({ type: "p", text: cells.join("  |  "), bold: Boolean(node.querySelector("th")) });
    } else if (node.children.length > 0) {
      Array.from(node.children).forEach(walk);
    } else if (node.textContent.trim()) {
      blocks.push({ type: "p", text: node.textContent.trim() });
    }
  };

  Array.from(doc.body.children).forEach(walk);
  if (blocks.length === 0 && doc.body.textContent.trim()) {
    blocks.push({ type: "p", text: doc.body.textContent.trim() });
  }
  return blocks;
}

export async function processPdfTool(slug, files, options = {}, onProgress = () => {}) {
  onProgress(5);

  if (slug === "markdown-en-pdf") {
    const blocks = parseMarkdownToBlocks(options.sourceText || "");
    const blob = await buildTextPdfFromBlocks(blocks, {
      title: options.docTitle || "Document OneClicPDF",
      margin: Number(options.docMargin || 52),
      baseFontSize: Number(options.docFontSize || 11)
    });
    onProgress(100);
    return {
      blob,
      mime: "application/pdf",
      filename: `OneClicPDF_document_${Date.now()}.pdf`
    };
  }

  if (slug === "html-en-pdf") {
    const blocks = parseHtmlToBlocks(options.sourceHtml || "");
    const blob = await buildTextPdfFromBlocks(blocks, {
      title: options.docTitle || "HTML Export OneClicPDF",
      margin: Number(options.docMargin || 48),
      baseFontSize: Number(options.docFontSize || 11)
    });
    onProgress(100);
    return {
      blob,
      mime: "application/pdf",
      filename: `OneClicPDF_html_${Date.now()}.pdf`
    };
  }

  if (!files || files.length === 0) {
    throw new Error("Ajoutez au moins un fichier pour lancer le traitement.");
  }

  if (slug === "pdf-en-jpg") {
    const format = options.imageExportFormat === "png" ? "png" : "jpg";
    const mime = format === "png" ? "image/png" : "image/jpeg";
    const dpi = Number(options.imageExportDpi || 150);
    const scale = dpi / 72;
    const pdfDoc = await openPdfJsDocument(files[0]);
    const zip = new JSZip();
    const previewImages = [];

    for (let p = 1; p <= pdfDoc.numPages; p += 1) {
      const { blob } = await renderPdfPageBlob(pdfDoc, p, { scale, mime, quality: 0.92 });
      const name = `page-${String(p).padStart(3, "0")}.${format}`;
      zip.file(name, blob);
      previewImages.push({ name, url: URL.createObjectURL(blob), size: blob.size });
      onProgress(Math.round((p / pdfDoc.numPages) * 88));
    }

    if (previewImages.length === 1 && !options.forceZip) {
      onProgress(100);
      const single = previewImages[0];
      const resBlob = await (await fetch(single.url)).blob();
      return {
        blob: resBlob,
        mime,
        filename: `OneClicPDF_page_1.${format}`,
        extraImages: previewImages
      };
    }

    const archive = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
    onProgress(100);
    return {
      blob: archive,
      mime: "application/zip",
      filename: `OneClicPDF_images_${Date.now()}.zip`,
      extraImages: previewImages
    };
  }

  if (slug === "pdf-en-texte" || slug === "pdf-en-markdown" || slug === "pdf-en-excel" || slug === "pdf-en-word") {
    const pages = await extractPdfPagesContent(files[0], onProgress);

    if (slug === "pdf-en-texte") {
      const textOut = pages
        .map((p) => {
          const lines = groupItemsIntoLines(p.items);
          return `=== Page ${p.pageNumber} ===\n${lines.map((l) => l.text).join("\n")}`;
        })
        .join("\n\n");
      const blob = new Blob([textOut], { type: "text/plain;charset=utf-8" });
      onProgress(100);
      return {
        blob,
        mime: "text/plain",
        filename: `OneClicPDF_texte_${Date.now()}.txt`,
        previewText: textOut
      };
    }

    if (slug === "pdf-en-markdown") {
      const allHeights = pages.flatMap((p) => p.items.map((it) => it.height)).sort((a, b) => a - b);
      const medianHeight = allHeights[Math.floor(allHeights.length / 2)] || 11;
      const mdOut = pages
        .map((p) => {
          const lines = groupItemsIntoLines(p.items);
          const body = lines
            .map((l) => {
              if (l.avgHeight >= medianHeight * 1.4) return `# ${l.text}`;
              if (l.avgHeight >= medianHeight * 1.18) return `## ${l.text}`;
              return l.text;
            })
            .join("\n\n");
          return `<!-- Page ${p.pageNumber} -->\n\n${body}`;
        })
        .join("\n\n---\n\n");

      const blob = new Blob([mdOut], { type: "text/markdown;charset=utf-8" });
      onProgress(100);
      return {
        blob,
        mime: "text/markdown",
        filename: `OneClicPDF_markdown_${Date.now()}.md`,
        previewText: mdOut
      };
    }

    if (slug === "pdf-en-excel") {
      const rows = [];
      pages.forEach((p) => {
        const lines = groupItemsIntoLines(p.items);
        lines.forEach((line) => {
          const cells = [];
          let currentCell = "";
          let prevEnd = null;
          for (const item of line.items) {
            if (prevEnd !== null && item.x - prevEnd > 14) {
              cells.push(currentCell.trim());
              currentCell = item.text;
            } else {
              currentCell = currentCell ? `${currentCell} ${item.text}` : item.text;
            }
            prevEnd = item.x + (item.width || item.text.length * 4.5);
          }
          if (currentCell.trim()) cells.push(currentCell.trim());
          if (cells.length > 0) rows.push(cells);
        });
      });

      const csvBody = rows
        .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"))
        .join("\r\n");
      const bom = "\uFEFF";
      const blob = new Blob([bom + csvBody], { type: "text/csv;charset=utf-8" });
      onProgress(100);
      return {
        blob,
        mime: "text/csv",
        filename: `OneClicPDF_tableau_${Date.now()}.csv`,
        previewRows: rows.slice(0, 30),
        totalRows: rows.length
      };
    }

    if (slug === "pdf-en-word") {
      const allHeights = pages.flatMap((p) => p.items.map((it) => it.height)).sort((a, b) => a - b);
      const medianHeight = allHeights[Math.floor(allHeights.length / 2)] || 11;
      const structuredPages = pages.map((p) => {
        const lines = groupItemsIntoLines(p.items).map((l) => ({
          text: l.text,
          isHeading: l.avgHeight >= medianHeight * 1.28
        }));
        return { pageNumber: p.pageNumber, lines };
      });

      let imagePages = [];
      if (options.wordMode === "hybrid") {
        const pdfDoc = await openPdfJsDocument(files[0]);
        for (let p = 1; p <= pdfDoc.numPages; p += 1) {
          imagePages.push(await renderPdfPageBlob(pdfDoc, p, { scale: 1.35, mime: "image/jpeg", quality: 0.85 }));
          onProgress(85 + Math.round((p / pdfDoc.numPages) * 12));
        }
      }

      const docxBlob = await buildDocxFromPages({
        title: files[0].name.replace(/\.pdf$/i, ""),
        structuredPages,
        imagePages
      });
      onProgress(100);
      return {
        blob: docxBlob,
        mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        filename: `OneClicPDF_${files[0].name.replace(/\.pdf$/i, "")}.docx`
      };
    }
  }

  if (slug === "jpg-en-pdf") {
    const outputPdf = await PDFDocument.create();
    const format = options.imagePageFormat || "a4";
    const orientation = options.imageOrientation || "portrait";
    const margin = Number(options.imageMargin ?? 20);
    const fit = options.imageFit || "contain";

    for (let i = 0; i < files.length; i += 1) {
      const img = await embedImageFile(outputPdf, files[i]);
      let pageSize;
      if (format === "auto") {
        pageSize = [img.width + margin * 2, img.height + margin * 2];
      } else if (format === "letter") {
        pageSize = orientation === "paysage" ? [792, 612] : [612, 792];
      } else {
        pageSize = orientation === "paysage" ? [841.89, 595.28] : [595.28, 841.89];
      }

      const page = outputPdf.addPage(pageSize);
      const [pw, ph] = pageSize;
      const availW = Math.max(20, pw - margin * 2);
      const availH = Math.max(20, ph - margin * 2);
      const scale =
        format === "auto"
          ? 1
          : fit === "cover"
            ? Math.max(availW / img.width, availH / img.height)
            : Math.min(availW / img.width, availH / img.height);
      const w = img.width * scale;
      const h = img.height * scale;

      page.drawImage(img, {
        x: (pw - w) / 2,
        y: (ph - h) / 2,
        width: w,
        height: h
      });
      onProgress(Math.round(((i + 1) / files.length) * 90));
    }

    const bytes = await outputPdf.save({ useObjectStreams: true });
    onProgress(100);
    return {
      blob: new Blob([bytes], { type: "application/pdf" }),
      mime: "application/pdf",
      filename: `OneClicPDF_images_${Date.now()}.pdf`
    };
  }

  if (slug === "reparer-pdf") {
    const rawBytes = await files[0].arrayBuffer();
    try {
      const source = await PDFDocument.load(rawBytes, { ignoreEncryption: true, updateMetadata: false });
      const repaired = await PDFDocument.create();
      const copied = await repaired.copyPages(source, source.getPageIndices());
      copied.forEach((p) => repaired.addPage(p));
      const outBytes = await repaired.save({ useObjectStreams: true });
      onProgress(100);
      return {
        blob: new Blob([outBytes], { type: "application/pdf" }),
        mime: "application/pdf",
        filename: `OneClicPDF_repare_${Date.now()}.pdf`,
        note: "Reconstruction structurelle réussie sans perte vectorielle."
      };
    } catch {
      const pdfDoc = await openPdfJsDocument(rawBytes);
      const recovered = await PDFDocument.create();
      for (let p = 1; p <= pdfDoc.numPages; p += 1) {
        const { blob } = await renderPdfPageBlob(pdfDoc, p, { scale: 1.6, mime: "image/jpeg", quality: 0.9 });
        const img = await recovered.embedJpg(await blob.arrayBuffer());
        const page = recovered.addPage([img.width * 0.625, img.height * 0.625]);
        page.drawImage(img, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
        onProgress(Math.round((p / pdfDoc.numPages) * 92));
      }
      const outBytes = await recovered.save({ useObjectStreams: true });
      onProgress(100);
      return {
        blob: new Blob([outBytes], { type: "application/pdf" }),
        mime: "application/pdf",
        filename: `OneClicPDF_recupere_${Date.now()}.pdf`,
        note: "Document récupéré via moteur visuel de secours."
      };
    }
  }

  if (slug === "compresser-pdf") {
    const level = options.compressionLevel || "recommended";
    const originalBytes = await files[0].arrayBuffer();
    const originalPdf = await PDFDocument.load(originalBytes, { ignoreEncryption: true });

    const lightDoc = await PDFDocument.create();
    const lightPages = await lightDoc.copyPages(originalPdf, originalPdf.getPageIndices());
    lightPages.forEach((p) => lightDoc.addPage(p));
    const lightBytes = await lightDoc.save({ useObjectStreams: true });

    if (level === "light") {
      onProgress(100);
      return {
        blob: new Blob([lightBytes], { type: "application/pdf" }),
        mime: "application/pdf",
        filename: `OneClicPDF_compresse_${Date.now()}.pdf`
      };
    }

    const scale = level === "extreme" ? 1.0 : 1.35;
    const quality = level === "extreme" ? 0.48 : 0.72;
    const pdfDoc = await openPdfJsDocument(originalBytes);
    const rasterPdf = await PDFDocument.create();

    for (let p = 1; p <= pdfDoc.numPages; p += 1) {
      const origPage = originalPdf.getPage(p - 1);
      const { width, height } = origPage.getSize();
      const { blob } = await renderPdfPageBlob(pdfDoc, p, { scale, mime: "image/jpeg", quality });
      const jpg = await rasterPdf.embedJpg(await blob.arrayBuffer());
      const outPage = rasterPdf.addPage([width, height]);
      outPage.drawImage(jpg, { x: 0, y: 0, width, height });
      onProgress(Math.round((p / pdfDoc.numPages) * 90));
    }

    const rasterBytes = await rasterPdf.save({ useObjectStreams: true });
    const bestBytes = rasterBytes.byteLength < lightBytes.byteLength ? rasterBytes : lightBytes;
    const note =
      bestBytes === lightBytes
        ? "Le document était déjà très léger : la version structurelle optimale a été conservée."
        : `Compression ${level === "extreme" ? "extrême" : "recommandée"} appliquée.`;

    onProgress(100);
    return {
      blob: new Blob([bestBytes], { type: "application/pdf" }),
      mime: "application/pdf",
      filename: `OneClicPDF_compresse_${Date.now()}.pdf`,
      note
    };
  }

  if (slug === "diviser-pdf") {
    const rawBytes = await files[0].arrayBuffer();
    const source = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
    const mode = options.splitMode || "select";

    if (mode === "split-each" || mode === "split-every") {
      const zip = new JSZip();
      const step = mode === "split-each" ? 1 : Math.max(1, Number(options.splitEvery || 2));
      const total = source.getPageCount();
      let partIdx = 1;

      for (let start = 0; start < total; start += step) {
        const partPdf = await PDFDocument.create();
        const slice = [];
        for (let i = start; i < Math.min(total, start + step); i += 1) slice.push(i);
        const copied = await partPdf.copyPages(source, slice);
        copied.forEach((p) => partPdf.addPage(p));
        const bytes = await partPdf.save({ useObjectStreams: true });
        zip.file(`partie-${String(partIdx).padStart(3, "0")}.pdf`, bytes);
        partIdx += 1;
        onProgress(Math.round(((start + step) / total) * 90));
      }

      const archive = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
      onProgress(100);
      return {
        blob: archive,
        mime: "application/zip",
        filename: `OneClicPDF_divise_${Date.now()}.zip`
      };
    }

    const selectedIndexes =
      Array.isArray(options.selectedPages) && options.selectedPages.length > 0
        ? options.selectedPages
        : parsePageSelection(options.pageRange, source.getPageCount());

    const out = await PDFDocument.create();
    const copied = await out.copyPages(source, selectedIndexes);
    copied.forEach((p) => out.addPage(p));
    const bytes = await out.save({ useObjectStreams: true });
    onProgress(100);
    return {
      blob: new Blob([bytes], { type: "application/pdf" }),
      mime: "application/pdf",
      filename: `OneClicPDF_extrait_${Date.now()}.pdf`
    };
  }

  if (slug === "organiser-pdf" || slug === "supprimer-pages-pdf") {
    const rawBytes = await files[0].arrayBuffer();
    const source = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
    const pageItems = Array.isArray(options.pageItems) && options.pageItems.length > 0
      ? options.pageItems.filter((item) => !item.deleted)
      : source.getPageIndices().map((idx) => ({ pageIndex: idx, rotation: 0 }));

    if (pageItems.length === 0) {
      throw new Error("Vous devez conserver au moins une page dans le document.");
    }

    const out = await PDFDocument.create();
    const copied = await out.copyPages(source, pageItems.map((i) => i.pageIndex));
    copied.forEach((page, idx) => {
      const extraRot = pageItems[idx].rotation || 0;
      if (extraRot !== 0) {
        page.setRotation(degrees((page.getRotation().angle + extraRot) % 360));
      }
      out.addPage(page);
    });

    const bytes = await out.save({ useObjectStreams: true });
    onProgress(100);
    return {
      blob: new Blob([bytes], { type: "application/pdf" }),
      mime: "application/pdf",
      filename: `OneClicPDF_${slug}_${Date.now()}.pdf`
    };
  }

  if (slug === "censurer-pdf") {
    const rawBytes = await files[0].arrayBuffer();
    const source = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
    const redactions = options.redactions || [];
    if (redactions.length === 0) {
      throw new Error("Tracez au moins une zone de censure noire sur l'aperçu de la page.");
    }

    const pdfDoc = await openPdfJsDocument(rawBytes);
    const out = await PDFDocument.create();
    const total = source.getPageCount();

    for (let i = 0; i < total; i += 1) {
      const pageRedactions = redactions.filter((r) => r.pageIndex === i);
      if (pageRedactions.length === 0) {
        const [copied] = await out.copyPages(source, [i]);
        out.addPage(copied);
      } else {
        const origPage = source.getPage(i);
        const { width: pdfW, height: pdfH } = origPage.getSize();
        const page = await pdfDoc.getPage(i + 1);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext("2d", { alpha: false });
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;

        ctx.fillStyle = "#000000";
        pageRedactions.forEach((box) => {
          ctx.fillRect(
            box.xPct * canvas.width,
            box.yPct * canvas.height,
            box.wPct * canvas.width,
            box.hPct * canvas.height
          );
        });

        const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        const img = await out.embedPng(await pngBlob.arrayBuffer());
        const outPage = out.addPage([pdfW, pdfH]);
        outPage.drawImage(img, { x: 0, y: 0, width: pdfW, height: pdfH });
      }
      onProgress(Math.round(((i + 1) / total) * 92));
    }

    const bytes = await out.save({ useObjectStreams: true });
    onProgress(100);
    return {
      blob: new Blob([bytes], { type: "application/pdf" }),
      mime: "application/pdf",
      filename: `OneClicPDF_censure_${Date.now()}.pdf`,
      note: `${redactions.length} zone(s) censurée(s) définitivement.`
    };
  }

  // Standard multi-or-single PDF document operations
  const loadedDocs = [];
  for (let i = 0; i < files.length; i += 1) {
    const bytes = await files[i].arrayBuffer();
    loadedDocs.push(await PDFDocument.load(bytes, { ignoreEncryption: true }));
    onProgress(Math.round(((i + 1) / files.length) * 40));
  }

  const outputPdf = await PDFDocument.create();
  const font = await outputPdf.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await outputPdf.embedFont(StandardFonts.Helvetica);
  const firstDoc = loadedDocs[0];

  for (let docIdx = 0; docIdx < loadedDocs.length; docIdx += 1) {
    const src = loadedDocs[docIdx];
    const copied = await outputPdf.copyPages(src, src.getPageIndices());
    copied.forEach((page, pageIdx) => {
      if (slug === "faire-pivoter-pdf") {
        const customRot = options.pageRotations?.[pageIdx];
        const angle = customRot !== undefined ? customRot : Number(options.rotation || 90);
        page.setRotation(degrees((page.getRotation().angle + angle) % 360));
      } else if (slug === "studio-workflow" && options.wfRotate) {
        page.setRotation(degrees((page.getRotation().angle + Number(options.wfRotateAngle || 90)) % 360));
      }
      outputPdf.addPage(page);
    });
  }

  const pages = outputPdf.getPages();

  if (slug === "rogner-pdf") {
    const crop = options.cropMargins || { top: 5, right: 5, bottom: 5, left: 5 };
    const applyAll = options.cropApplyAll !== false;
    const targetIdx = Number(options.activePageIndex || 0);

    pages.forEach((page, idx) => {
      if (!applyAll && idx !== targetIdx) return;
      const box = page.getMediaBox();
      const leftCut = (box.width * Number(crop.left || 0)) / 100;
      const rightCut = (box.width * Number(crop.right || 0)) / 100;
      const topCut = (box.height * Number(crop.top || 0)) / 100;
      const bottomCut = (box.height * Number(crop.bottom || 0)) / 100;
      const newW = Math.max(40, box.width - leftCut - rightCut);
      const newH = Math.max(40, box.height - topCut - bottomCut);
      const newX = box.x + leftCut;
      const newY = box.y + bottomCut;
      page.setCropBox(newX, newY, newW, newH);
      page.setMediaBox(newX, newY, newW, newH);
    });
  }

  if (slug === "filigrane-pdf" || (slug === "studio-workflow" && options.wfWatermark)) {
    if (options.watermarkType === "image" && options.watermarkImageFile) {
      const img = await embedImageFile(outputPdf, options.watermarkImageFile);
      const opacity = Math.max(0.05, Math.min(1, Number(options.watermarkOpacity || 30) / 100));
      const scalePct = Math.max(0.1, Math.min(0.8, Number(options.watermarkImageScale || 30) / 100));
      pages.forEach((page) => {
        const { width, height } = page.getSize();
        const targetW = width * scalePct;
        const targetH = (img.height / img.width) * targetW;
        page.drawImage(img, {
          x: (width - targetW) / 2,
          y: (height - targetH) / 2,
          width: targetW,
          height: targetH,
          opacity
        });
      });
    } else {
      applyWatermarkToPages(pages, font, options);
    }
  }

  if (slug === "numeros-de-pages-pdf" || (slug === "studio-workflow" && options.wfPageNumbers)) {
    applyPageNumbersToPages(pages, font, options);
  }

  if (slug === "signer-pdf") {
    const placements = options.signaturePlacements || [];
    if (!options.signatureDataUrl) {
      throw new Error("Créez ou importez d'abord votre signature.");
    }
    if (placements.length === 0) {
      throw new Error("Cliquez sur l'aperçu du document pour placer votre signature.");
    }
    const sigBytes = await dataUrlToBytes(options.signatureDataUrl);
    const sigImg = await outputPdf.embedPng(sigBytes);

    placements.forEach((pl) => {
      const targetPages = pl.allPages ? pages : [pages[pl.pageIndex]].filter(Boolean);
      targetPages.forEach((page) => {
        const { width, height } = page.getSize();
        const w = pl.wPct * width;
        const h = (sigImg.height / sigImg.width) * w;
        const x = pl.xPct * width;
        const y = height - pl.yPct * height - h;
        page.drawImage(sigImg, { x, y, width: w, height: h });
      });
    });
  }

  if (slug === "modifier-pdf") {
    const annotations = options.annotations || [];
    if (annotations.length === 0) {
      throw new Error("Ajoutez au moins un texte, un tampon ou un surlignage sur le document.");
    }

    annotations.forEach((ann) => {
      const page = pages[ann.pageIndex];
      if (!page) return;
      const { width, height } = page.getSize();
      const x = ann.xPct * width;
      const yTop = ann.yPct * height;

      if (ann.kind === "highlight") {
        const w = (ann.wPct || 0.25) * width;
        const h = (ann.hPct || 0.04) * height;
        page.drawRectangle({
          x,
          y: height - yTop - h,
          width: w,
          height: h,
          color: hexToRgbColor(ann.color || "#fde047"),
          opacity: 0.42
        });
      } else if (ann.kind === "stamp") {
        const label = sanitizeWinAnsi(ann.text || "APPROUVÉ");
        const size = Number(ann.size || 16);
        const tw = font.widthOfTextAtSize(label, size);
        const padX = 10;
        const padY = 6;
        const boxW = tw + padX * 2;
        const boxH = size + padY * 2;
        const color = hexToRgbColor(ann.color || "#dc2626");
        const boxY = height - yTop - boxH;
        page.drawRectangle({
          x,
          y: boxY,
          width: boxW,
          height: boxH,
          borderColor: color,
          borderWidth: 2
        });
        page.drawText(label, {
          x: x + padX,
          y: boxY + padY + 2,
          size,
          font,
          color
        });
      } else {
        const size = Number(ann.size || 13);
        page.drawText(sanitizeWinAnsi(ann.text || ""), {
          x,
          y: height - yTop - size,
          size,
          font: regularFont,
          color: hexToRgbColor(ann.color || "#0f172a")
        });
      }
    });
  }

  if (slug === "pdf-en-pdfa") {
    try {
      outputPdf.getForm().flatten();
    } catch {
      // Document may not contain interactive form fields
    }
    outputPdf.setTitle(options.metadataTitle || firstDoc.getTitle() || files[0].name.replace(/\.pdf$/i, ""));
    outputPdf.setAuthor(options.metadataAuthor || firstDoc.getAuthor() || "OneClicPDF Archive");
    outputPdf.setSubject(firstDoc.getSubject() || "Archive PDF normalisée");
    outputPdf.setCreator("OneClicPDF Studio");
    outputPdf.setProducer("OneClicPDF PDF/A Engine");
    outputPdf.setModificationDate(new Date());
  }

  if (slug === "modifier-metadata") {
    if (options.wipeMetadata) {
      outputPdf.setTitle("");
      outputPdf.setAuthor("");
      outputPdf.setSubject("");
      outputPdf.setKeywords([]);
      outputPdf.setCreator("");
      outputPdf.setProducer("");
    } else {
      outputPdf.setTitle(options.metadataTitle || "");
      outputPdf.setAuthor(options.metadataAuthor || "");
      outputPdf.setSubject(options.metadataSubject || "");
      outputPdf.setKeywords(
        String(options.metadataKeywords || "")
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean)
      );
      outputPdf.setCreator(options.metadataCreator || "OneClicPDF");
    }
  }

  if (slug === "studio-workflow" && options.wfCleanMetadata) {
    outputPdf.setTitle("");
    outputPdf.setAuthor("");
    outputPdf.setSubject("");
    outputPdf.setKeywords([]);
    outputPdf.setCreator("OneClicPDF Studio");
    outputPdf.setProducer("OneClicPDF Studio");
  }

  let finalBytes = await outputPdf.save({ useObjectStreams: true, addDefaultPage: false });

  if (slug === "studio-workflow" && options.wfCompress) {
    onProgress(70);
    const pdfDoc = await openPdfJsDocument(finalBytes.buffer.slice(0));
    const compressedPdf = await PDFDocument.create();
    for (let p = 1; p <= pdfDoc.numPages; p += 1) {
      const { width, height } = outputPdf.getPage(p - 1).getSize();
      const { blob } = await renderPdfPageBlob(pdfDoc, p, { scale: 1.35, mime: "image/jpeg", quality: 0.72 });
      const jpg = await compressedPdf.embedJpg(await blob.arrayBuffer());
      const pg = compressedPdf.addPage([width, height]);
      pg.drawImage(jpg, { x: 0, y: 0, width, height });
      onProgress(70 + Math.round((p / pdfDoc.numPages) * 26));
    }
    const compBytes = await compressedPdf.save({ useObjectStreams: true });
    if (compBytes.byteLength < finalBytes.byteLength) {
      finalBytes = compBytes;
    }
  }

  onProgress(100);
  return {
    blob: new Blob([finalBytes], { type: "application/pdf" }),
    mime: "application/pdf",
    filename: `OneClicPDF_${slug}_${Date.now()}.pdf`
  };
}
