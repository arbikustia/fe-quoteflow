import { toServedImageUrl } from "./image.util";

describe("toServedImageUrl", (): void => {
  it("should replace the host of an uploaded image", (): void => {
    expect(toServedImageUrl("https://old.example.com/api/image/a.jpg")).toBe("https://be.daalushijab.bantuit.my.id/api/image/a.jpg");
  });

  it("should keep other values", (): void => {
    expect(toServedImageUrl("https://cdn.example.com/a.jpg")).toBe("https://cdn.example.com/a.jpg");
    expect(toServedImageUrl(null)).toBeNull();
  });
});
