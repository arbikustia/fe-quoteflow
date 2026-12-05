import test from "@/libs/unit-test";

import MasterMainContainer from "./MasterMain.container";

jest.mock("./MasterMain.hook", () => ({
  useMasterIllustrationsLoaded: (): boolean => true,
}));

jest.mock("@/app/shared/PageLayout", () => ({
  PageLayout: ({ children }: { children: React.ReactNode }): React.ReactElement => <main>{children}</main>,
}));

describe("MasterMainContainer snapshot", (): void => {
  test.assertSnapshots(MasterMainContainer, [{ props: {}, desc: "should render the master data menu" }]);
});
