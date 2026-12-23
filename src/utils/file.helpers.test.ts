import { downloadObjectUrl } from "./file.helpers";

describe("downloadObjectUrl", () => {
  it("should download the file with its name and release the URL", () => {
    const revokeObjectURL = jest.fn();
    let downloaded = "";

    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeObjectURL });
    const click = jest.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement): void {
      downloaded = `${this.href} ${this.download}`;
    });

    downloadObjectUrl("blob:customers", "customers.xlsx");

    expect(downloaded).toBe("blob:customers customers.xlsx");
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:customers");
    click.mockRestore();
  });
});
