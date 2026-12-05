import type { UniqueRule } from "./apiRequest.type";
import { findDuplicateMessage, getApiErrorMessage, getResponseErrorMessages } from "./apiRequest.util";

describe("getResponseErrorMessages", () => {
  it("should return the reason given by the API", () => {
    expect(getResponseErrorMessages(400, { messages: ["Email already registered."] })).toBe("Email already registered.");
    expect(getResponseErrorMessages(400, { errors: { Name: ["Name is required."] } })).toBe("Name is required.");
  });

  it("should replace database duplicate errors with a readable message", () => {
    expect(getResponseErrorMessages(500, { messages: "duplicate key value violates unique constraint" })).toContain("already exists");
  });

  it("should explain the status when the API gives no reason", () => {
    expect(getResponseErrorMessages(0)).toContain("Unable to reach the server");
    expect(getResponseErrorMessages(409, "")).toContain("already exists");
    expect(getResponseErrorMessages(500, "<html>")).toBeNull();
  });
});

describe("getApiErrorMessage", () => {
  it("should use the API message or the fallback", () => {
    expect(getApiErrorMessage({ status: 400, data: ["One.", "Two."] }, "Failed.")).toBe("One. Two.");
    expect(getApiErrorMessage({ status: 500, data: null }, "Failed.")).toBe("Failed.");
    expect(getApiErrorMessage(new Error("x"), "Failed.")).toBe("Failed.");
  });
});

describe("findDuplicateMessage", () => {
  const records = [{ id: "1", name: "Lighting" }, { id: "2", name: "Sound" }, { id: "3", name: "Sound" }];
  const rule: UniqueRule = { url: "/api/category/paged", fields: ["name"] };

  it("should find a duplicate regardless of case and spaces", () => {
    expect(findDuplicateMessage(rule, { name: " lighting " }, records)).toBe("Name \"lighting\" already exists. Please use a different one.");
    expect(findDuplicateMessage(rule, { name: "Video" }, records)).toBeNull();
  });

  it("should ignore the edited record and values that did not change", () => {
    expect(findDuplicateMessage({ ...rule, id: "1" }, { name: "Lighting" }, records)).toBeNull();
    expect(findDuplicateMessage({ ...rule, id: "2" }, { name: "Sound" }, records)).toBeNull();
    expect(findDuplicateMessage({ ...rule, id: "1" }, { name: "Sound" }, records)).toContain("already exists");
  });
});
