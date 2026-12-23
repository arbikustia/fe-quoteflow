import type * as React from "react";

import { formatIndonesianDateTime } from "@/utils/date.helpers";

import type { DeliveryOrderMobileCardProps } from "./DeliveryOrder.type";

/**
 * Render a delivery order card on mobile, without any prices.
 * @param {DeliveryOrderMobileCardProps} props - Delivery order and click callback
 * @returns {React.ReactElement} - Delivery order card
 */
export const DeliveryOrderMobileCard = (props: DeliveryOrderMobileCardProps): React.ReactElement => {
  const { deliveryOrder, onClick } = props;

  /**
   * Notify the click callback with this card's delivery order.
   * @returns {void} - Nothing
   */
  const handleClick = (): void => onClick(deliveryOrder);

  return (
    <button
      type="button"
      onClick={handleClick}
      className="group block w-full min-w-0 rounded-3xl border border-border-strong bg-background-surface p-5 text-left shadow-small transition-colors hover:bg-background-subtle/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-primary"
    >
      <span className="block min-w-0 break-all text-lg font-medium text-text-secondary">{deliveryOrder.invoiceNumber}</span>
      <span className="mt-4 grid min-w-0 grid-cols-3 gap-x-3 gap-y-2">
        <span className="text-lg text-text-tertiary">Event</span>
        <span className="col-span-2 break-words text-lg font-semibold text-text-primary">{deliveryOrder.name}</span>
        <span className="text-lg text-text-tertiary">Customer</span>
        <span className="col-span-2 break-words text-lg text-text-secondary">{deliveryOrder.customerName}</span>
      </span>
      <span className="mt-4 block border-t border-border-default pt-4">
        <span className="block text-lg text-text-tertiary">Event period</span>
        <span className="mt-1 block break-words text-lg font-medium leading-relaxed text-text-primary">
          {`${formatIndonesianDateTime(deliveryOrder.startDate)} – ${formatIndonesianDateTime(deliveryOrder.endDate)}`}
        </span>
      </span>
    </button>
  );
};
