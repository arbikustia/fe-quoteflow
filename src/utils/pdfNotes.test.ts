import type jsPDF from "jspdf";

import { drawPdfNotes, ensurePdfSpace, parsePdfNotes } from "./pdfNotes";

const doc = {
  addPage: jest.fn(),
  getFontSize: (): number => 1,
  getStringUnitWidth: (text: string): number => text.length * 2,
  internal: { scaleFactor: 1 },
  line: jest.fn(),
  setDrawColor: jest.fn(),
  setFont: jest.fn(),
  setLineWidth: jest.fn(),
  setTextColor: jest.fn(),
  text: jest.fn(),
};
const pdf = doc as never as jsPDF;

describe("pdfNotes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should number ordered items per level and mark bullets", () => {
    const html = [
      "<ol>",
      "<li data-list=\"ordered\">A</li>",
      "<li data-list=\"ordered\" class=\"ql-indent-1\">A1</li>",
      "<li data-list=\"ordered\" class=\"ql-indent-1\">A2</li>",
      "<li data-list=\"ordered\">B</li>",
      "<li data-list=\"bullet\">C</li>",
      "</ol><p>D</p><ol><li data-list=\"ordered\">E</li></ol>",
    ].join("");

    expect(parsePdfNotes(html).map(({ marker, level }) => [marker, level])).toEqual([["1.", 0], ["1.", 1], ["2.", 1], ["2.", 0], ["•", 0], ["", 0], ["1.", 0]]);
  });

  it("should print nested lists as separate indented items", () => {
    const blocks = parsePdfNotes("<ol><li>A&nbsp;B<ul><li>C</li></ul></li><li>D</li></ol>");

    expect(blocks.map(({ marker, level, runs }) => [marker, level, runs.map((run) => run.text).join("")])).toEqual([["1.", 0, "A B"], ["•", 1, "C"], ["2.", 0, "D"]]);
  });

  it("should keep bold, underline and color", () => {
    const [block] = parsePdfNotes("<p>Bayar <strong style=\"color: rgb(230, 0, 0);\"><u>sekarang</u></strong></p>");

    expect(block.runs).toEqual([
      { text: "Bayar ", isBold: false, isUnderline: false, color: [0, 0, 0] },
      { text: "sekarang", isBold: true, isUnderline: true, color: [230, 0, 0] },
    ]);
  });

  it("should wrap long text below the text of its marker", () => {
    const lastY = drawPdfNotes(pdf, `<ol><li>${"kata ".repeat(30)}</li></ol>`, 100);
    const words = doc.text.mock.calls.filter(([text]) => text === "kata");

    expect(lastY).toBe(105);
    expect(words[0]).toEqual(["kata", 20, 100]);
    expect(words.find(([, , y]) => y === 105)).toEqual(["kata", 20, 105]);
  });

  it("should continue on a new page at the bottom", () => {
    expect(drawPdfNotes(pdf, "<p>A</p><p>B</p>", 275)).toBe(45);
    expect(doc.addPage).toHaveBeenCalledTimes(1);
    expect(ensurePdfSpace(pdf, 200, 20)).toBe(200);
  });

  it("should underline text", () => {
    drawPdfNotes(pdf, "<p><u>DP</u></p>", 100);

    expect(doc.line).toHaveBeenCalledWith(14, 100.7, 18, 100.7);
  });
});
