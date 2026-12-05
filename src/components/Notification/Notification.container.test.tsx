import { act, render, screen } from "@/libs/unit-test";

import { NotificationContainer } from "./Notification.container";
import { notify } from "./Notification.util";

describe("NotificationContainer", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("should show the latest notification and replay a repeated message", () => {
    render(<NotificationContainer />);
    expect(screen.queryByRole("alert")).toBeNull();

    act(() => notify("error", "Amount is too high."));
    expect(screen.getByRole("alert")).toHaveTextContent("Amount is too high.");

    act(() => jest.advanceTimersByTime(10000));
    expect(screen.queryByRole("alert")).toBeNull();

    act(() => notify("error", "Amount is too high."));
    expect(screen.getByRole("alert")).toHaveTextContent("Amount is too high.");
  });
});
