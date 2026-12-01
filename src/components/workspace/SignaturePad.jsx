"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser, PenTool, Type, Upload } from "lucide-react";

const PEN_COLORS = [
  { label: "Noir", value: "#0f172a" },
  { label: "Bleu encre", value: "#1d4ed8" },
  { label: "Rouge", value: "#dc2626" }
];

const CURSIVE_FONTS = [
  { label: "Classique", css: "italic 46px Georgia, serif" },
  { label: "Manuscrite", css: "italic 48px 'Brush Script MT', 'Segoe Script', cursive" },
  { label: "Moderne", css: "bold 40px system-ui, sans-serif" }
];

export default function SignaturePad({ value, onChange }) {
  const [tab, setTab] = useState("draw");
  const [penColor, setPenColor] = useState("#0f172a");
  const [typedName, setTypedName] = useState("Jean Dupont");
  const [fontIdx, setFontIdx] = useState(1);
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  const exportTrimmedCanvas = (sourceCanvas) => {
    const dataUrl = sourceCanvas.toDataURL("image/png");
    onChange(dataUrl);
  };

  useEffect(() => {
    if (tab !== "type") return;
    const canvas = document.createElement("canvas");
    canvas.width = 520;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = penColor;
    ctx.font = CURSIVE_FONTS[fontIdx].css;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(typedName || "Signature", canvas.width / 2, canvas.height / 2);
    exportTrimmedCanvas(canvas);
  }, [tab, typedName, penColor, fontIdx]);

  const getCoords = (event, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = event.touches ? event.touches[0].clientX : event.clientX;
    const clientY = event.touches ? event.touches[0].clientY : event.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  };

  const startDraw = (event) => {
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { x, y } = getCoords(event, canvas);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  const moveDraw = (event) => {
    if (!drawingRef.current) return;
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { x, y } = getCoords(event, canvas);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (canvasRef.current) {
      exportTrimmedCanvas(canvasRef.current);
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    onChange("");
  };

  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = Math.min(600, img.width);
        canvas.height = Math.round((img.height / img.width) * canvas.width);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        exportTrimmedCanvas(canvas);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
          {[
            { id: "draw", label: "Dessiner", icon: PenTool },
            { id: "type", label: "Taper", icon: Type },
            { id: "upload", label: "Image", icon: Upload }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  tab === item.id
                    ? "bg-rose-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {tab !== "upload" && (
          <div className="flex items-center gap-2">
            {PEN_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                title={c.label}
                onClick={() => setPenColor(c.value)}
                className={`h-6 w-6 rounded-full border-2 transition ${
                  penColor === c.value ? "scale-110 border-rose-500" : "border-white shadow"
                }`}
                style={{ backgroundColor: c.value }}
              />
            ))}
          </div>
        )}
      </div>

      {tab === "draw" && (
        <div>
          <div className="relative overflow-hidden rounded-xl border border-dashed border-slate-300 bg-white dark:border-slate-600">
            <canvas
              ref={canvasRef}
              width={520}
              height={160}
              onMouseDown={startDraw}
              onMouseMove={moveDraw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={moveDraw}
              onTouchEnd={endDraw}
              className="h-36 w-full cursor-crosshair touch-none"
            />
            <button
              type="button"
              onClick={clearCanvas}
              className="absolute right-2 top-2 flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-600"
            >
              <Eraser className="h-3.5 w-3.5" /> Effacer
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Dessinez votre signature ci-dessus, puis cliquez sur la page PDF pour la poser.
          </p>
        </div>
      )}

      {tab === "type" && (
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={typedName}
              onChange={(e) => setTypedName(e.target.value)}
              placeholder="Votre nom complet"
              className="option-input"
            />
            <select
              value={fontIdx}
              onChange={(e) => setFontIdx(Number(e.target.value))}
              className="option-input"
            >
              {CURSIVE_FONTS.map((f, idx) => (
                <option key={f.label} value={idx}>{f.label}</option>
              ))}
            </select>
          </div>
          {value && (
            <div className="flex h-24 items-center justify-center rounded-xl border border-slate-200 bg-white p-2">
              <img src={value} alt="Aperçu signature" className="max-h-20 object-contain" />
            </div>
          )}
        </div>
      )}

      {tab === "upload" && (
        <div className="space-y-3">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-6 text-center hover:border-rose-400 dark:border-slate-600 dark:bg-slate-900">
            <Upload className="mb-1.5 h-5 w-5 text-rose-600" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Importer une signature PNG ou JPG</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleUpload} className="hidden" />
          </label>
          {value && (
            <div className="flex h-24 items-center justify-center rounded-xl border border-slate-200 bg-white p-2">
              <img src={value} alt="Signature importée" className="max-h-20 object-contain" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
