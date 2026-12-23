import { fireEvent, render, screen } from "@/libs/unit-test";

import { DELIVERY_ORDER_ROW } from "@/fixture/delivery-order";

import { DeliveryOrderMobileCard } from "./DeliveryOrder.helper";

describe("DeliveryOrderMobileCard", (): void => {
  it("should render the card without price and notify clicks", (): void => {
    const onClick = jest.fn();
    render(<DeliveryOrderMobileCard deliveryOrder={DELIVERY_ORDER_ROW} onClick={onClick} />);

    fireEvent.click(screen.getByRole("button"));

    expect(screen.getByText("Annual Gala")).toBeTruthy();
    expect(screen.queryByText(/Rp/)).toBeNull();
    expect(onClick).toHaveBeenCalledWith(DELIVERY_ORDER_ROW);
  });
});
