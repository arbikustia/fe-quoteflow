import { fireEvent, render, screen } from "@/libs/unit-test";

import MasterMainContainer from "./MasterMain.container";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: (): jest.Mock => mockNavigate,
}));

jest.mock("./MasterMain.hook", () => ({
  useMasterIllustrationsLoaded: (): boolean => true,
}));

jest.mock("@/app/shared/PageLayout", () => ({
  PageLayout: ({ children }: { children: React.ReactNode }): React.ReactElement => <main>{children}</main>,
}));

describe("MasterMainContainer", (): void => {
  it("should navigate to the selected master page", (): void => {
    render(<MasterMainContainer />);
    fireEvent.click(screen.getByRole("button", { name: /Master Item/ }));

    expect(mockNavigate).toHaveBeenCalledWith("/master-item");
  });
});
