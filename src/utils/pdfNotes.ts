import type jsPDF from "jspdf";

type RgbColor = [number, number, number];

type PdfNoteStyle = { isBold: boolean; isUnderline: boolean; color: RgbColor };

export type PdfNoteRun = PdfNoteStyle & { text: string };

/** One paragraph or list item. */
export type PdfNoteBlock = { marker: string; level: number; runs: PdfNoteRun[] };

const BLACK: RgbColor = [0, 0, 0];
const LINE_HEIGHT = 5;
const LEFT_X = 14;
const RIGHT_X = 196;
const LEVEL_INDENT = 5;
const PAGE_TOP_Y = 45;
/** Text below this line would overlap the footer of the page frame. */
const PAGE_BOTTOM_Y = 275;

/**
 * Parse a CSS color as written by the rich text editor.
 * @param {string} color - CSS color, `rgb(r, g, b)`
 * @param {RgbColor} fallback - Color of the parent element
 * @returns {RgbColor} - RGB values
 */
const _parseColor = (color: string, fallback: RgbColor): RgbColor => {
  const channels = (color.match(/\d+/g) ?? []).map(Number);

  return channels.length < 3 ? fallback : [channels[0], channels[1], channels[2]];
};

/**
 * Get the nesting level of a list item: nested lists in saved HTML, an indent class in raw Quill HTML.
 * @param {HTMLElement} item - List item
 * @returns {number} - Zero-based level
 */
const _getListLevel = (item: HTMLElement): number => {
  const indent = Number(/ql-indent-(\d)/.exec(item.className)?.[1] ?? 0);
  const parentItem = item.parentElement?.closest("li");

  return parentItem ? _getListLevel(parentItem) + 1 : indent;
};

/**
 * Collect the styled text of a node. Nested lists are skipped: their items are separate blocks.
 * @param {Node} node - Text or element node
 * @param {PdfNoteStyle} style - Style of the parent element
 * @returns {PdfNoteRun[]} - Styled text runs
 */
const _collectRuns = (node: Node, style: PdfNoteStyle): PdfNoteRun[] => {
  if (!(node instanceof HTMLElement)) {
    const text = (node.textContent ?? "").replace(/\s+/g, " ");

    return text ? [{ ...style, text }] : [];
  }

  if (["OL", "UL"].includes(node.tagName)) {
    return [];
  }

  const childStyle: PdfNoteStyle = {
    isBold: style.isBold || ["STRONG", "B"].includes(node.tagName),
    isUnderline: style.isUnderline || node.tagName === "U",
    color: _parseColor(node.style.color, style.color),
  };

  return Array.from(node.childNodes).flatMap((child) => _collectRuns(child, childStyle));
};

/**
 * Parse rich text editor HTML into printable blocks, numbering ordered lists per level.
 * @param {string} html - Editor HTML
 * @returns {PdfNoteBlock[]} - Paragraphs and list items in order
 */
export const parsePdfNotes = (html: string): PdfNoteBlock[] => {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  let counters: number[] = [];

  return Array.from(body.querySelectorAll<HTMLElement>("p, li, h1, h2, h3")).map((element) => {
    const runs = _collectRuns(element, { isBold: false, isUnderline: false, color: BLACK });

    if (element.tagName !== "LI") {
      counters = [];

      return { marker: "", level: 0, runs };
    }

    const level = _getListLevel(element);

    // Raw Quill HTML keeps both list types in <ol> and marks the type on the item.
    if (element.dataset.list === "bullet" || element.parentElement?.tagName === "UL") {
      counters = counters.slice(0, level);

      return { marker: "•", level, runs };
    }

    counters = [...counters.slice(0, level), (counters[level] ?? 0) + 1];

    return { marker: `${counters[level]}.`, level, runs };
  });
};

/**
 * Move to a new page when the needed height does not fit.
 * @param {jsPDF} doc - jspdf instance
 * @param {number} y - Current Y position
 * @param {number} height - Height still needed below the position
 * @returns {number} - Y position to draw at
 */
export const ensurePdfSpace = (doc: jsPDF, y: number, height: number): number => {
  if (y + height <= PAGE_BOTTOM_Y) {
    return y;
  }

  doc.addPage();

  return PAGE_TOP_Y;
};

/**
 * Measure text as it is drawn. `doc.getTextWidth` applies kerning, which `doc.text` does not, so spaces would shrink.
 * @param {jsPDF} doc - jspdf instance
 * @param {string} text - Text to measure
 * @returns {number} - Width in document units
 */
const _getTextWidth = (doc: jsPDF, text: string): number => (
  (doc.getStringUnitWidth(text, { doKerning: false }) * doc.getFontSize()) / doc.internal.scaleFactor
);

/**
 * Draw one word or space with its style.
 * @param {jsPDF} doc - jspdf instance
 * @param {PdfNoteRun} run - Styled text
 * @param {number} x - X position
 * @param {number} y - Y position
 * @returns {void} - No return value
 */
const _drawRun = (doc: jsPDF, run: PdfNoteRun, x: number, y: number): void => {
  doc.setTextColor(...run.color);
  doc.text(run.text, x, y);

  if (run.isUnderline) {
    doc.setDrawColor(...run.color);
    doc.setLineWidth(0.2);
    doc.line(x, y + 0.7, x + _getTextWidth(doc, run.text), y + 0.7);
  }
};

/**
 * Draw a block, wrapping words at the right margin and aligning wrapped lines with the text.
 * @param {jsPDF} doc - jspdf instance
 * @param {PdfNoteBlock} block - Paragraph or list item
 * @param {number} startY - Y position of the first line
 * @returns {number} - Y position of the last line
 */
const _drawBlock = (doc: jsPDF, block: PdfNoteBlock, startY: number): number => {
  const words = block.runs.flatMap((run) => (run.text.match(/\S+|\s+/g) ?? []).map((text) => ({ ...run, text })));
  const markerX = LEFT_X + block.level * LEVEL_INDENT;
  let y = ensurePdfSpace(doc, startY, 0);

  doc.setFont("helvetica", block.runs[0]?.isBold ? "bold" : "normal");
  const textX = block.marker ? markerX + _getTextWidth(doc, `${block.marker} `) : markerX;
  let x = textX;

  if (block.marker) {
    _drawRun(doc, { ...(block.runs[0] ?? { isBold: false, color: BLACK }), isUnderline: false, text: block.marker }, markerX, y);
  }

  words.forEach((word) => {
    doc.setFont("helvetica", word.isBold ? "bold" : "normal");
    const width = _getTextWidth(doc, word.text);

    if (x > textX && x + width > RIGHT_X) {
      x = textX;
      y = ensurePdfSpace(doc, y + LINE_HEIGHT, 0);
    }

    if (x === textX && !word.text.trim()) {
      return;
    }

    _drawRun(doc, word, x, y);
    x += width;
  });

  return y;
};

/**
 * Draw rich text notes, continuing on new pages when they do not fit.
 * @param {jsPDF} doc - jspdf instance
 * @param {string} html - Editor HTML
 * @param {number} startY - Y position of the first line
 * @returns {number} - Y position of the last line
 */
export const drawPdfNotes = (doc: jsPDF, html: string, startY: number): number => {
  const lastY = parsePdfNotes(html).reduce((y, block) => _drawBlock(doc, block, y) + LINE_HEIGHT, startY) - LINE_HEIGHT;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(...BLACK);
  doc.setDrawColor(...BLACK);

  return lastY;
};
