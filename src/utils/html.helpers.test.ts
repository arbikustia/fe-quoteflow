import { getHtmlText } from "./html.helpers";

describe("getHtmlText", () => {
  it("should separate blocks and drop tags", () => {
    expect(getHtmlText("<ol><li>Satu</li><li><strong>Dua</strong></li></ol><p>Tiga&nbsp;&amp;</p>")).toBe("Satu Dua Tiga &");
  });

  it("should separate nested list items", () => {
    expect(getHtmlText("<ol><li>Satu<ul><li>Dua</li></ul></li></ol>")).toBe("Satu Dua");
  });

  it("should return an empty text for an empty editor", () => {
    expect(getHtmlText("<p><br></p>")).toBe("");
  });
});
