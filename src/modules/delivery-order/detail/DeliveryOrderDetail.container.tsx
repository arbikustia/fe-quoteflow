import type { ReactElement } from "react";

import { DeliveryOrderDetailComponent } from "./DeliveryOrderDetail.component";
import { useDeliveryOrderDetail } from "./DeliveryOrderDetail.hook";

/**
 * Render the delivery order detail container.
 * @returns {ReactElement} - Delivery order detail page
 */
const DeliveryOrderDetailContainer = (): ReactElement => {
  const detailState = useDeliveryOrderDetail();

  return <DeliveryOrderDetailComponent {...detailState} />;
};

export default DeliveryOrderDetailContainer;
