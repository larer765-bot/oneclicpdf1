let pdfjsPromise = null;

export async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist/legacy/build/pdf.mjs").then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      return mod;
    });
  }
  return pdfjsPromise;
}

export async function openPdfJsDocument(fileOrBuffer) {
  const pdfjs = await getPdfJs();
  const data = fileOrBuffer instanceof ArrayBuffer
    ? new Uint8Array(fileOrBuffer.slice(0))
    : new Uint8Array(await fileOrBuffer.arrayBuffer());
  const loadingTask = pdfjs.getDocument({ data });
  return loadingTask.promise;
}

export async function renderPdfPage(pdfDoc, pageNumber, { scale = 0.45, mime = "image/jpeg", quality = 0.82 } = {}) {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(viewport.width));
  canvas.height = Math.max(1, Math.ceil(viewport.height));
  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  const dataUrl = canvas.toDataURL(mime, quality);
  return {
    pageNumber,
    width: canvas.width,
    height: canvas.height,
    dataUrl
  };
}

export async function renderPdfPageBlob(pdfDoc, pageNumber, { scale = 1.5, mime = "image/jpeg", quality = 0.9 } = {}) {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(viewport.width));
  canvas.height = Math.max(1, Math.ceil(viewport.height));
  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
  return { blob, width: canvas.width, height: canvas.height };
}

export async function extractPdfPagesContent(file, onProgress) {
  const pdfDoc = await openPdfJsDocument(file);
  const pages = [];

  for (let pageNumber = 1; pageNumber <= pdfDoc.numPages; pageNumber += 1) {
    const page = await pdfDoc.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const items = textContent.items
      .filter((item) => typeof item.str === "string" && item.str.trim().length > 0)
      .map((item) => {
        const [, , , scaleY, x, y] = item.transform;
        return {
          text: item.str,
          x,
          y,
          width: item.width || 0,
          height: Math.abs(scaleY) || item.height || 10
        };
      });

    pages.push({
      pageNumber,
      items
    });

    if (onProgress) {
      onProgress(Math.round((pageNumber / pdfDoc.numPages) * 85));
    }
  }

  return pages;
}

export function groupItemsIntoLines(items, yTolerance = 4) {
  if (!items || items.length === 0) return [];
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines = [];

  for (const item of sorted) {
    const existing = lines.find((line) => Math.abs(line.y - item.y) <= yTolerance);
    if (existing) {
      existing.items.push(item);
    } else {
      lines.push({ y: item.y, items: [item] });
    }
  }

  return lines.map((line) => {
    line.items.sort((a, b) => a.x - b.x);
    const avgHeight = line.items.reduce((sum, it) => sum + it.height, 0) / line.items.length;
    const text = line.items.map((it) => it.text).join(" ").replace(/\s+/g, " ").trim();
    return { y: line.y, avgHeight, text, items: line.items };
  });
}
