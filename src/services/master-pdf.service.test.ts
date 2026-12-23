import apiClient from "@/libs/api/ApiClient/ApiClient";

import { loadActivePdfNotes } from "./master-pdf.service";

describe("loadActivePdfNotes", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should return the active notes", async () => {
    const get = jest.spyOn(apiClient, "get").mockResolvedValue({ data: { status: true, data: { id: "1", keterangan: "<p>Lunas</p>", status: 1 }, messages: null } });

    await expect(loadActivePdfNotes()).resolves.toBe("<p>Lunas</p>");
    expect(get).toHaveBeenCalledWith("/api/setting-pdf/active");
  });

  it("should return null when no notes are active", async () => {
    jest.spyOn(apiClient, "get").mockResolvedValue({ data: { status: false, data: null, messages: ["No active setting PDF found."] } });

    await expect(loadActivePdfNotes()).resolves.toBeNull();
  });
});
