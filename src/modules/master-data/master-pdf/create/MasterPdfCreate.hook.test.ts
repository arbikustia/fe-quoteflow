import type { SyntheticEvent } from "react";

import { act, renderHook } from "@/libs/unit-test";

import { useMasterPdfCreate } from "./MasterPdfCreate.hook";
import type { MasterPdfCreateParams } from "./MasterPdfCreate.type";

const mockNavigate = jest.fn();
const mockLogCreate = jest.fn();
const mockLogEdit = jest.fn();

jest.mock("react-router-dom", () => ({ useNavigate: (): jest.Mock => mockNavigate }));
jest.mock("@/hooks/useMasterActivityLog", () => ({
  useMasterActivityLog: (): { logCreate: jest.Mock; logEdit: jest.Mock } => ({ logCreate: mockLogCreate, logEdit: mockLogEdit }),
}));

const EVENT = { preventDefault: jest.fn() } as Partial<SyntheticEvent<HTMLFormElement>> as SyntheticEvent<HTMLFormElement>;

/**
 * Build a mutation trigger.
 * @param {Promise<unknown>} result - Unwrapped result
 * @returns {jest.Mock} - Trigger
 */
const createTrigger = (result: Promise<unknown>): jest.Mock => jest.fn(() => ({ unwrap: (): Promise<unknown> => result }));

/**
 * Build hook params.
 * @param {Partial<MasterPdfCreateParams>} [overrides] - Params to override
 * @returns {MasterPdfCreateParams} - Hook params
 */
const createParams = (overrides?: Partial<MasterPdfCreateParams>): MasterPdfCreateParams => ({
  mode: "create",
  initialValues: { keterangan: "", isActive: true },
  createPdf: createTrigger(Promise.resolve({ status: true })),
  updatePdf: createTrigger(Promise.resolve({ status: true })),
  ...overrides,
});

describe("useMasterPdfCreate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should require notes", async () => {
    const params = createParams();
    const { result } = renderHook(() => useMasterPdfCreate(params));

    act(() => result.current.handleKeteranganChange("<p><br></p>"));
    await act(() => result.current.handleSubmit(EVENT));

    expect(result.current.errorMessage).toBe("Keterangan is required.");
    expect(params.createPdf).not.toHaveBeenCalled();
  });

  it("should create, log and return to the list", async () => {
    const params = createParams();
    const { result } = renderHook(() => useMasterPdfCreate(params));

    act(() => result.current.handleKeteranganChange("<p>Lunas</p>"));
    await act(() => result.current.handleSubmit(EVENT));

    expect(params.createPdf).toHaveBeenCalledWith({ keterangan: "<p>Lunas</p>", status: 1 });
    expect(mockLogCreate).toHaveBeenCalledWith("Lunas");
    expect(mockNavigate).toHaveBeenCalledWith("/master-pdf", { state: { successMessage: "PDF created successfully." } });
  });

  it("should update the loaded record with the edited status", async () => {
    const params = createParams({ id: "1", mode: "edit", initialValues: { keterangan: "<p>Lama</p>", isActive: false } });
    const { result } = renderHook(() => useMasterPdfCreate(params));

    act(() => result.current.handleStatusChange(true));
    await act(() => result.current.handleSubmit(EVENT));

    expect(params.updatePdf).toHaveBeenCalledWith({ id: "1", keterangan: "<p>Lama</p>", status: 1 });
    expect(mockLogEdit).toHaveBeenCalledWith("Lama");
  });

  it("should show backend and network failures", async () => {
    const initialValues = { keterangan: "<p>A</p>", isActive: true };
    const rejected = renderHook(() => useMasterPdfCreate(createParams({ initialValues, createPdf: createTrigger(Promise.resolve({ status: false, messages: ["Already active."] })) })));
    const failed = renderHook(() => useMasterPdfCreate(createParams({ initialValues, createPdf: jest.fn(() => ({ unwrap: (): Promise<never> => Promise.reject(new Error("network")) })) })));

    await act(() => rejected.result.current.handleSubmit(EVENT));
    await act(() => failed.result.current.handleSubmit(EVENT));

    expect(rejected.result.current.errorMessage).toBe("Already active.");
    expect(failed.result.current.errorMessage).toBeTruthy();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("should go back to the list", () => {
    const { result } = renderHook(() => useMasterPdfCreate(createParams()));

    act(() => result.current.handleBack());

    expect(mockNavigate).toHaveBeenCalledWith("/master-pdf");
  });
});
