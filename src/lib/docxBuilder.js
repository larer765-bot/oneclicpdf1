import JSZip from "jszip";

function escapeXml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildParagraphXml(text, { heading = false, bold = false, sizeHalfPt = 22 } = {}) {
  const safe = escapeXml(text);
  if (heading) {
    return `<w:p><w:pPr><w:pStyle w:val="Heading1"/><w:spacing w:before="200" w:after="100"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="30"/></w:rPr><w:t xml:space="preserve">${safe}</w:t></w:r></w:p>`;
  }
  const boldXml = bold ? "<w:b/>" : "";
  return `<w:p><w:pPr><w:spacing w:after="120"/></w:pPr><w:r><w:rPr>${boldXml}<w:sz w:val="${sizeHalfPt}"/></w:rPr><w:t xml:space="preserve">${safe}</w:t></w:r></w:p>`;
}

export async function buildDocxFromPages({ title = "Document", structuredPages = [], imagePages = [] }) {
  const zip = new JSZip();

  const hasImages = imagePages.length > 0;
  const mediaEntries = [];
  const relEntries = [];

  if (hasImages) {
    imagePages.forEach((img, idx) => {
      const rId = `rId${idx + 2}`;
      const filename = `image${idx + 1}.jpg`;
      mediaEntries.push({ filename, blob: img.blob });
      relEntries.push(
        `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${filename}"/>`
      );
    });
  }

  const bodyParts = [];

  if (hasImages) {
    imagePages.forEach((img, idx) => {
      const rId = `rId${idx + 2}`;
      const maxWidthEmu = 5760000; // ~16cm
      const ratio = img.height / Math.max(1, img.width);
      const widthEmu = maxWidthEmu;
      const heightEmu = Math.round(maxWidthEmu * ratio);

      bodyParts.push(
        `<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${widthEmu}" cy="${heightEmu}"/><wp:docPr id="${idx + 1}" name="Page ${idx + 1}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${idx + 1}" name="image${idx + 1}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${widthEmu}" cy="${heightEmu}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`
      );

      if (structuredPages[idx] && structuredPages[idx].lines.length > 0) {
        bodyParts.push(buildParagraphXml(`— Texte extrait (Page ${idx + 1}) —`, { bold: true, sizeHalfPt: 18 }));
        structuredPages[idx].lines.forEach((line) => {
          bodyParts.push(buildParagraphXml(line.text, { sizeHalfPt: 20 }));
        });
      }

      if (idx < imagePages.length - 1) {
        bodyParts.push(`<w:p><w:r><w:br w:type="page"/></w:r></w:p>`);
      }
    });
  } else {
    structuredPages.forEach((page, idx) => {
      if (structuredPages.length > 1) {
        bodyParts.push(buildParagraphXml(`Page ${page.pageNumber}`, { heading: true }));
      }
      if (page.lines.length === 0) {
        bodyParts.push(buildParagraphXml("(Page sans texte sélectionnable)", { sizeHalfPt: 20 }));
      } else {
        page.lines.forEach((line) => {
          bodyParts.push(buildParagraphXml(line.text, { heading: line.isHeading }));
        });
      }
      if (idx < structuredPages.length - 1) {
        bodyParts.push(`<w:p><w:r><w:br w:type="page"/></w:r></w:p>`);
      }
    });
  }

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="jpg" ContentType="image/jpeg"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`
  );

  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  zip.file(
    "word/_rels/document.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  ${relEntries.join("\n  ")}
</Relationships>`
  );

  zip.file(
    "word/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:color w:val="1E293B"/><w:sz w:val="30"/></w:rPr>
  </w:style>
</w:styles>`
  );

  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
  xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
  <w:body>
    ${bodyParts.join("\n    ")}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/>
    </w:sectPr>
  </w:body>
</w:document>`
  );

  for (const media of mediaEntries) {
    zip.file(`word/media/${media.filename}`, media.blob);
  }

  return zip.generateAsync({
    type: "blob",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  });
}
