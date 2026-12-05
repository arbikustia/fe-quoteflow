import { pickRecordById } from "./detail.util";

const RESPONSE = {
  status: true,
  messages: ["ok"],
  data: [{ id: "a", role: "admin" }, { id: "b", role: "staff" }],
};

describe("pickRecordById", (): void => {
  it("should return the record with the id", (): void => {
    expect(pickRecordById(RESPONSE, "b")).toEqual({ status: true, messages: ["ok"], data: { id: "b", role: "staff" } });
  });

  it("should return null when the record is missing", (): void => {
    expect(pickRecordById(RESPONSE, "c").data).toBeNull();
  });
});
