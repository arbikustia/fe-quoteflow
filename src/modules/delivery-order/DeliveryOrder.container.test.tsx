import type * as React from "react";

import { render, screen } from "@/libs/unit-test";

import { usePagePermission } from "@/hooks/usePagePermission";

import DeliveryOrderContainer from "./DeliveryOrder.container";

jest.mock("@/modules/invoice/Invoice.hook", () => ({ useInvoicePagination: (): Record<string, never> => ({}) }));
jest.mock("./DeliveryOrder.hook", () => ({ useDeliveryOrderNavigation: (): Record<string, never> => ({}) }));
jest.mock("./DeliveryOrder.component", () => ({
  DeliveryOrderComponent: (): React.ReactElement => <div>Delivery order list</div>,
}));
jest.mock("@/hooks/usePagePermission", () => ({ usePagePermission: jest.fn() }));

describe("DeliveryOrderContainer", (): void => {
  it("should render the list with view permission", (): void => {
    jest.mocked(usePagePermission).mockReturnValue({ canView: true } as never);
    render(<DeliveryOrderContainer />);

    expect(screen.getByText("Delivery order list")).toBeTruthy();
    expect(usePagePermission).toHaveBeenCalledWith("/delivery-order");
  });

  it("should render nothing without view permission", (): void => {
    jest.mocked(usePagePermission).mockReturnValue({ canView: false } as never);
    render(<DeliveryOrderContainer />);

    expect(screen.queryByText("Delivery order list")).toBeNull();
  });
});
