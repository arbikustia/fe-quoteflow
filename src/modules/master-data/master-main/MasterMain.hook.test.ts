import { act, renderHook } from "@/libs/unit-test";

import { MASTER_MAIN_IMAGES } from "./MasterMain.config";
import { useMasterIllustrationsLoaded } from "./MasterMain.hook";

const originalImage = global.Image;

afterEach((): void => {
  global.Image = originalImage;
});

describe("useMasterIllustrationsLoaded", (): void => {
  it("should finish after every illustration settled", (): void => {
    const images: HTMLImageElement[] = [];

    global.Image = jest.fn(() => {
      const image = document.createElement("img");

      Object.defineProperty(image, "complete", { value: false });
      images.push(image);

      return image;
    }) as typeof Image;

    const { result } = renderHook(() => useMasterIllustrationsLoaded());

    act((): void => images.slice(1).forEach((image) => image.dispatchEvent(new Event("load"))));
    expect(result.current).toBe(false);

    act((): void => { images[0].dispatchEvent(new Event("error")); });
    expect(images).toHaveLength(MASTER_MAIN_IMAGES.size);
    expect(result.current).toBe(true);
  });
});
