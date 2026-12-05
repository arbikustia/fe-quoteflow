import test from "@/libs/unit-test";

import NoteContainer from "./Note.container";

jest.mock("@/hooks/usePagePermission", () => ({
  usePagePermission: jest.fn(() => ({ canView: true })),
}));

jest.mock("./Note.hook", () => ({
  useNote: jest.fn(() => ({})),
}));

jest.mock("./Note.component", () => ({
  NoteComponent: (): React.ReactElement => <div>Note page</div>,
}));

describe("NoteContainer snapshot", (): void => {
  test.assertSnapshots(NoteContainer, [{ props: {}, desc: "should render the note page" }]);
});
