import {
  Combine,
  Crop,
  FileCode2,
  FileOutput,
  FileSpreadsheet,
  FileText,
  FileType,
  Files,
  GitCompareArrows,
  Hash,
  Image,
  Minimize2,
  PenTool,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  Stamp,
  Tag,
  Trash2,
  WandSparkles,
  Wrench
} from "lucide-react";

export const TOOL_ICONS = {
  "fusionner-pdf": Files,
  "diviser-pdf": FileText,
  "organiser-pdf": Combine,
  "supprimer-pages-pdf": Trash2,
  "compresser-pdf": Minimize2,
  "reparer-pdf": Wrench,
  "pdf-en-pdfa": ShieldCheck,
  "jpg-en-pdf": Image,
  "markdown-en-pdf": FileType,
  "html-en-pdf": FileCode2,
  "pdf-en-jpg": Image,
  "pdf-en-word": FileOutput,
  "pdf-en-excel": FileSpreadsheet,
  "pdf-en-markdown": FileText,
  "pdf-en-texte": FileText,
  "faire-pivoter-pdf": RotateCw,
  "rogner-pdf": Crop,
  "numeros-de-pages-pdf": Hash,
  "filigrane-pdf": Stamp,
  "signer-pdf": PenTool,
  "modifier-pdf": PenTool,
  "censurer-pdf": ShieldAlert,
  "comparer-pdf": GitCompareArrows,
  "modifier-metadata": Tag,
  "studio-workflow": WandSparkles
};

export function getToolIcon(slug) {
  return TOOL_ICONS[slug] || FileText;
}
