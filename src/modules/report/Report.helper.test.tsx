import { MOCK_REPORT_ORDER } from "@/fixture/report";
import { fireEvent, render, screen } from "@/libs/unit-test";

import { OrderMobileCard, ReportDateRangeFields, ReportDateRangePicker } from "./Report.helper";

describe("OrderMobileCard", () => {
  it("should render event, customer, period and total", () => {
    render(<OrderMobileCard order={MOCK_REPORT_ORDER} onEditStatus={jest.fn()} />);

    const card = screen.getByRole("button");

    expect(card).toHaveTextContent("Resepsi12");
    expect(card).toHaveTextContent("Arbi");
    expect(card).toHaveTextContent("31 Oktober 2026 06:00 – 01 November 2026 06:00");
    expect(card).toHaveTextContent("active");
  });

  it("should call onEditStatus with the order when clicked", () => {
    const onEditStatus = jest.fn();

    render(<OrderMobileCard order={MOCK_REPORT_ORDER} onEditStatus={onEditStatus} />);
    fireEvent.click(screen.getByRole("button"));

    expect(onEditStatus).toHaveBeenCalledWith(MOCK_REPORT_ORDER);
  });
});

const MOCK_RANGE = { startDate: "2026-11-10", endDate: "2026-11-20" };

describe("ReportDateRangePicker", () => {
  it("should show the selected range and clear it", () => {
    const onDateRangeChange = jest.fn();
    const { container } = render(<ReportDateRangePicker dateRange={MOCK_RANGE} onDateRangeChange={onDateRangeChange} />);

    expect(screen.getByPlaceholderText("Event from")).toHaveValue("10 Nov 2026");
    expect(screen.getByPlaceholderText("Event to")).toHaveValue("20 Nov 2026");

    fireEvent.click(container.querySelector(".ant-picker-clear") as HTMLElement);
    expect(onDateRangeChange).toHaveBeenCalledWith({ startDate: "", endDate: "" });
  });
});

describe("ReportDateRangeFields", () => {
  it("should drop the end date when the new start date is after it", () => {
    const onDateRangeChange = jest.fn();

    render(<ReportDateRangeFields dateRange={MOCK_RANGE} onDateRangeChange={onDateRangeChange} />);
    fireEvent.click(screen.getByRole("textbox", { name: "Event from" }));
    fireEvent.click(screen.getByTitle("2026-11-25"));

    expect(onDateRangeChange).toHaveBeenCalledWith({ startDate: "2026-11-25", endDate: "" });
  });

  it("should keep the start date when the end date changes", () => {
    const onDateRangeChange = jest.fn();

    render(<ReportDateRangeFields dateRange={MOCK_RANGE} onDateRangeChange={onDateRangeChange} />);
    fireEvent.click(screen.getByRole("textbox", { name: "Event to" }));
    fireEvent.click(screen.getByTitle("2026-11-15"));

    expect(onDateRangeChange).toHaveBeenCalledWith({ startDate: "2026-11-10", endDate: "2026-11-15" });
  });
});
