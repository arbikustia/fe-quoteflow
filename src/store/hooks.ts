import { type TypedUseSelectorHook,useDispatch, useSelector } from "react-redux";

import type { AppDispatch,RootState } from "./index";

/**
 * Get the typed store dispatch.
 * @returns {AppDispatch} - Store dispatch
 */
export const useAppDispatch = (): AppDispatch => useDispatch<AppDispatch>();

export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
