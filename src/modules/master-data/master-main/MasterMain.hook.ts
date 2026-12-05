import { useEffect, useState } from "react";

import { MASTER_MAIN_IMAGES } from "./MasterMain.config";

/**
 * Preload master illustrations before displaying master cards.
 *
 * @returns {boolean} Whether all master illustrations finished loading
 */
export const useMasterIllustrationsLoaded = (): boolean => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const sources = Array.from(MASTER_MAIN_IMAGES.values());
    let loadedCount = 0;

    /**
     * Mark one illustration as settled and reveal cards once all settled.
     *
     * @returns {void} No return value
     */
    const markLoaded = (): void => {
      loadedCount += 1;

      if (loadedCount === sources.length && isMounted) {
        setIsLoaded(true);
      }
    };

    sources.forEach((source) => {
      const image = new Image();

      image.onload = markLoaded;
      image.onerror = markLoaded;
      image.src = source;

      if (image.complete) {
        markLoaded();
      }
    });

    return (): void => {
      isMounted = false;
    };
  }, []);

  return isLoaded;
};
