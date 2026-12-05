import type { ApiEnvelope } from "@/types/api.type";

/** Query params that fetch every record of a paged endpoint in one page. */
// ponytail: scans one 1000-row page; switch to GET /{id} once the backend returns full details.
export const ALL_RECORDS_PARAMS = { PageNumber: 1, PageSize: 1000, SearchTerm: "" };

/**
 * Pick one record from a paged response, for APIs without a usable detail endpoint.
 * @param {ApiEnvelope<T | T[] | null>} response - Paged response holding every record
 * @param {string} id - Record ID
 * @returns {ApiEnvelope<T | null>} - Detail response, with null when the record is missing
 */
export const pickRecordById = <T extends { id: string }>(response: ApiEnvelope<T | T[] | null>, id: string): ApiEnvelope<T | null> => ({
  ...response,
  data: Array.isArray(response.data) ? (response.data.find((record) => record.id === id) ?? null) : response.data,
});
