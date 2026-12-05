import { useEffect, useRef, useState } from "react";

import type { DateRangePickerState } from "./DateRangePicker.type";

const SWIPE_CLOSE_DISTANCE = 60;

/**
 * Manage both date popups and close them on a backdrop click or downward swipe.
 * @returns {DateRangePickerState} - Popup state and handlers
 */
export const useDateRangePicker = (): DateRangePickerState => {
  const [isOpenStart, setIsOpenStart] = useState(false);
  const [isOpenEnd, setIsOpenEnd] = useState(false);
  const touchStartY = useRef<number | null>(null);

  useEffect((): (() => void) => {
    /**
     * Close both popups.
     * @returns {void} - No return value
     */
    const closePopups = (): void => {
      setIsOpenStart(false);
      setIsOpenEnd(false);
    };

    /**
     * Close the popups when the backdrop itself is clicked.
     * @param {MouseEvent} event - Click event
     * @returns {void} - No return value
     */
    const handleClick = (event: MouseEvent): void => {
      if (event.target instanceof Element && event.target.classList.contains("date-range-popup")) {
        closePopups();
      }
    };

    /**
     * Remember where the touch started.
     * @param {TouchEvent} event - Touch event
     * @returns {void} - No return value
     */
    const handleTouchStart = (event: TouchEvent): void => {
      touchStartY.current = event.touches[0].clientY;
    };

    /**
     * Close the popups after a downward swipe outside the time list.
     * @param {TouchEvent} event - Touch event
     * @returns {void} - No return value
     */
    const handleTouchEnd = (event: TouchEvent): void => {
      if (touchStartY.current === null) {
        return;
      }

      const distance = event.changedTouches[0].clientY - touchStartY.current;
      const isTimeList = event.target instanceof Element && event.target.closest(".ant-picker-time-panel-column") !== null;

      touchStartY.current = null;

      if (!isTimeList && distance > SWIPE_CLOSE_DISTANCE) {
        closePopups();
      }
    };

    document.addEventListener("click", handleClick, true);
    document.addEventListener("touchstart", handleTouchStart, { passive: true, capture: true });
    document.addEventListener("touchend", handleTouchEnd, { passive: true, capture: true });

    return (): void => {
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("touchstart", handleTouchStart, true);
      document.removeEventListener("touchend", handleTouchEnd, true);
    };
  }, []);

  return { isOpenStart, isOpenEnd, onOpenStartChange: setIsOpenStart, onOpenEndChange: setIsOpenEnd };
};
