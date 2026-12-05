import test from "@/libs/unit-test";

import { NoteComponent } from "./Note.component";
import type { NoteProps } from "./Note.type";

jest.mock("@/app/layout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }): React.ReactNode => children,
}));

const baseProps: NoteProps = {
  notes: [{ id: "1", content: "<p>Isi catatan</p>", status: 1, updatedAt: "2 Nov 2026" }],
  selectedNote: null,
  deletingNote: null,
  isDeleting: false,
  errorMessage: null,
  onBack: jest.fn(),
  onCreateNote: jest.fn(),
  onOpenNote: jest.fn(),
  onCloseNote: jest.fn(),
  onEditNote: jest.fn(),
  onDeleteNote: jest.fn(),
  onCancelDelete: jest.fn(),
  onConfirmDelete: jest.fn(),
};

describe("NoteComponent snapshot", (): void => {
  test.assertSnapshots(NoteComponent, [
    { props: baseProps, desc: "should render the notes" },
    { props: { ...baseProps, notes: [] }, desc: "should render the empty state" },
  ]);
});
