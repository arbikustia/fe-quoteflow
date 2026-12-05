import { fireEvent, render, screen } from "@/libs/unit-test";

import { Pagination } from "./Pagination.component";

describe("Pagination Component", () => {
  it("should render page size dropdown, pages, and navigation buttons", (): void => {
    const onPageChange = jest.fn();
    const onPageSizeChange = jest.fn();

    render(
      <Pagination
        currentPage={1}
        totalPages={10}
        pageSize={10}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    );

    const pageSizeSelect = screen.getByRole("combobox", { name: "Documents per page" });
    expect(pageSizeSelect).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "10" })).toBeInTheDocument();

    const prevButton = screen.getByRole("button", { name: /Previous/i });
    const nextButton = screen.getByRole("button", { name: /Next/i });

    expect(prevButton).toBeDisabled();
    expect(nextButton).not.toBeDisabled();

    fireEvent.click(nextButton);
    expect(onPageChange).toHaveBeenCalledWith(2);

    fireEvent.mouseDown(pageSizeSelect);
    fireEvent.click(screen.getByRole("option", { name: "20" }));
    expect(onPageSizeChange).toHaveBeenCalledWith(20);
  });

  it("should disable next when there are no pages", (): void => {
    render(<Pagination currentPage={1} totalPages={0} pageSize={10} onPageChange={jest.fn()} onPageSizeChange={jest.fn()} />);

    expect(screen.getByRole("button", { name: /Next/i })).toBeDisabled();
  });

  it("should handle page click and disabled next button on last page", (): void => {
    const onPageChange = jest.fn();
    const onPageSizeChange = jest.fn();

    render(
      <Pagination
        currentPage={5}
        totalPages={5}
        pageSize={10}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    );

    const prevButton = screen.getByRole("button", { name: /Previous/i });
    const nextButton = screen.getByRole("button", { name: /Next/i });

    expect(prevButton).not.toBeDisabled();
    expect(nextButton).toBeDisabled();

    fireEvent.click(prevButton);
    expect(onPageChange).toHaveBeenCalledWith(4);

    fireEvent.click(screen.getByRole("button", { name: "3" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });
});
