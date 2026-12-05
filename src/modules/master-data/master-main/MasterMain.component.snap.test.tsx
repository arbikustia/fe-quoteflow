import test from "@/libs/unit-test";

import { MasterMainComponent } from "./MasterMain.component";
import { MASTER_MAIN_CONFIG } from "./MasterMain.config";

jest.mock("@/app/shared/PageLayout", () => ({
  PageLayout: ({ children }: { children: React.ReactNode }): React.ReactElement => <main>{children}</main>,
}));

const baseProps = { cards: MASTER_MAIN_CONFIG.slice(0, 2), onCardClick: jest.fn(), onBack: jest.fn() };

describe("MasterMainComponent snapshot", (): void => {
  test.assertSnapshots(MasterMainComponent, [
    { props: baseProps, desc: "should render the master cards" },
    { props: { ...baseProps, isLoaded: false }, desc: "should render the loading skeletons" },
  ]);
});
