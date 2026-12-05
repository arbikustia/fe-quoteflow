import { fireEvent, render, screen } from "@/libs/unit-test";

import { MasterMainComponent } from "./MasterMain.component";
import { MASTER_MAIN_CONFIG } from "./MasterMain.config";

jest.mock("@/app/shared/PageLayout", () => ({
  PageLayout: ({ children }: { children: React.ReactNode }): React.ReactElement => <main>{children}</main>,
}));

describe("MasterMainComponent", (): void => {
  it("should open the selected master page", (): void => {
    const onCardClick = jest.fn();

    render(<MasterMainComponent cards={MASTER_MAIN_CONFIG} onCardClick={onCardClick} onBack={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /Master Customer/ }));

    expect(onCardClick).toHaveBeenCalledWith("/master-customer");
  });

  it("should render skeletons while illustrations load", (): void => {
    render(<MasterMainComponent cards={MASTER_MAIN_CONFIG} onCardClick={jest.fn()} onBack={jest.fn()} isLoaded={false} />);

    expect(screen.getAllByRole("status", { name: "Loading master data" })).toHaveLength(MASTER_MAIN_CONFIG.length);
  });
});
