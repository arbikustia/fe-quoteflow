import type { ReactElement } from "react";

import DeliveryOrder from "@/modules/delivery-order";

/**
 * Render the delivery order list page.
 * @returns {ReactElement} - Delivery order page
 */
export default function DeliveryOrderPage(): ReactElement {
  return <DeliveryOrder />;
}
