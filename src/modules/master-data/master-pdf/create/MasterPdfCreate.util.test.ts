import { buildPdfPayload, formatPdfMessages, normalizePdfFormSource } from "./MasterPdfCreate.util";

const DEFAULTS = { keterangan: "", isActive: true };

describe("MasterPdfCreate util", () => {
  it("should resolve the form source per state", () => {
    const data = { status: true, data: { id: "1", keterangan: "<p>A</p>", status: 0 }, messages: null };

    expect(normalizePdfFormSource({ isLoading: false })).toEqual({ formStatus: "ready", initialValues: DEFAULTS });
    expect(normalizePdfFormSource({ id: "1", isLoading: true })).toEqual({ formStatus: "loading", initialValues: DEFAULTS });
    expect(normalizePdfFormSource({ id: "1", isLoading: false })).toEqual({ formStatus: "error", initialValues: DEFAULTS });
    expect(normalizePdfFormSource({ id: "1", data, isLoading: false } as never)).toEqual({ formStatus: "ready", initialValues: { keterangan: "<p>A</p>", isActive: false } });
  });

  it("should build the request body", () => {
    expect(buildPdfPayload({ keterangan: "<p>A</p>", isActive: true })).toEqual({ keterangan: "<p>A</p>", status: 1 });
    expect(buildPdfPayload({ keterangan: "<p>A</p>", isActive: false })).toEqual({ keterangan: "<p>A</p>", status: 0 });
  });

  it("should format backend messages with a fallback", () => {
    expect(formatPdfMessages(["A", "B"])).toBe("A B");
    expect(formatPdfMessages([])).toBe("Unable to save PDF notes. Please try again.");
    expect(formatPdfMessages(null)).toBe("Unable to save PDF notes. Please try again.");
  });
});
