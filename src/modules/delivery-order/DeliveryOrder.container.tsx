import type * as React from "react";

import { usePagePermission } from "@/hooks/usePagePermission";

import { useInvoicePagination } from "@/modules/invoice/Invoice.hook";

import { DeliveryOrderComponent } from "./DeliveryOrder.component";
import { useDeliveryOrderNavigation } from "./DeliveryOrder.hook";

/**
 * Render the delivery order list; renders nothing without view permission.
 * @returns {React.ReactElement | null} - Delivery order list page
 */
const DeliveryOrderContainer = (): React.ReactElement | null => {
  const pagination = useInvoicePagination();
  const navigation = useDeliveryOrderNavigation();
  const { canView } = usePagePermission("/delivery-order");

  if (!canView) {
    return null;
  }

  return <DeliveryOrderComponent {...pagination} {...navigation} />;
};

export default DeliveryOrderContainer;
