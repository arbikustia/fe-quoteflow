import { act, renderHook, waitFor } from "@/libs/unit-test";

import { useNote } from "./Note.hook";

const mockNavigate = jest.fn();
const mockDeleteNote = jest.fn();
const mockLogDelete = jest.fn();
const mockNotes = { status: true, data: [{ id: "1", content: "Catatan", status: 1, created_at: "2026-11-02T08:00:00", updated_at: "" }], messages: [] };

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: (): jest.Mock => mockNavigate,
}));

jest.mock("@/hooks/useMasterActivityLog", () => ({
  useMasterActivityLog: () => ({ logView: jest.fn(), logDelete: mockLogDelete }),
}));

jest.mock("@/services/note.service", () => ({
  useGetNotesQuery: () => ({ data: mockNotes }),
  useDeleteNoteMutation: () => [mockDeleteNote, { isLoading: false }],
}));

describe("useNote", (): void => {
  beforeEach((): void => {
    jest.clearAllMocks();
  });

  it("should open, close and edit a note", (): void => {
    const { result } = renderHook(() => useNote());
    const note = result.current.notes[0];

    act((): void => result.current.onOpenNote(note));
    expect(result.current.selectedNote).toBe(note);

    act((): void => result.current.onCloseNote());
    expect(result.current.selectedNote).toBeNull();

    result.current.onEditNote(note);
    expect(mockNavigate).toHaveBeenCalledWith("/note/edit/1", { state: { note } });
  });

  it("should delete the selected note and log it", async (): Promise<void> => {
    mockDeleteNote.mockReturnValue({ unwrap: () => Promise.resolve({ status: true, data: null, messages: [] }) });
    const { result } = renderHook(() => useNote());

    act((): void => result.current.onDeleteNote(result.current.notes[0]));
    act((): void => { void result.current.onConfirmDelete(); });

    await waitFor((): void => expect(result.current.deletingNote).toBeNull());
    expect(mockDeleteNote).toHaveBeenCalledWith({ id: "1" });
    expect(mockLogDelete).toHaveBeenCalledWith("Catatan");
  });

  it("should keep the note and show the message when deletion is rejected", async (): Promise<void> => {
    mockDeleteNote.mockReturnValue({ unwrap: () => Promise.resolve({ status: false, data: null, messages: ["Ditolak"] }) });
    const { result } = renderHook(() => useNote());

    act((): void => result.current.onDeleteNote(result.current.notes[0]));
    act((): void => { void result.current.onConfirmDelete(); });

    await waitFor((): void => expect(result.current.errorMessage).toBe("Ditolak"));
    expect(result.current.deletingNote).not.toBeNull();
  });
});
