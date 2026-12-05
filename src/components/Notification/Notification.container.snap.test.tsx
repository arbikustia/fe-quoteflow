import test from "@/libs/unit-test";

import { NotificationContainer } from "./Notification.container";
import { notify } from "./Notification.util";

describe("NotificationContainer snapshot", () => {
  beforeAll(() => notify("success", "Saved."));

  test.assertSnapshots(NotificationContainer, [{ props: {}, desc: "should render the latest notification" }]);
});
