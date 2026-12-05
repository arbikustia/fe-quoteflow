import { z } from "zod";

import type { ApiMessages } from "@/types/api.type";

import type { UniqueField, UniqueRecord, UniqueRule } from "./apiRequest.type";
import { ApiErrorBodySchema } from "./apiRequest.type";

const DUPLICATE_MESSAGE = "This data already exists. Please use a different value.";

/** Database errors that mean "duplicate" but are not readable for users. */
const DATABASE_DUPLICATE_PATTERN = /duplicate (key|entry)|unique (constraint|index|key)/i;

const STATUS_MESSAGES: Partial<Record<number, string>> = {
  0: "Unable to reach the server. Check your connection and try again.",
  401: "Your session has expired. Please log in again.",
  403: "You do not have permission to do this.",
  409: DUPLICATE_MESSAGE,
};

const ApiErrorMessageSchema = z.object({ data: z.union([z.string(), z.array(z.string())]) });

/**
 * Join API messages into one sentence.
 * @param {ApiMessages} [messages] - API messages
 * @returns {string} - Joined messages, empty when there are none
 */
const _joinMessages = (messages?: ApiMessages): string => (Array.isArray(messages) ? messages.join(" ") : (messages ?? "")).trim();

/**
 * Turn a failed response into messages the user can read.
 * @param {number} status - HTTP status, 0 when the server was not reached
 * @param {unknown} [body] - Response body
 * @returns {ApiMessages} - Readable messages, or null when the API gave no usable reason
 */
export const getResponseErrorMessages = (status: number, body?: unknown): ApiMessages => {
  const parsedBody = ApiErrorBodySchema.safeParse(body);
  const messages = parsedBody.success ? parsedBody.data.messages : undefined;
  const validationMessages = parsedBody.success ? Object.values(parsedBody.data.errors ?? {}).flatMap((errors) => errors ?? []) : [];
  const text = _joinMessages(messages) || validationMessages.join(" ");

  if (DATABASE_DUPLICATE_PATTERN.test(text)) {
    return DUPLICATE_MESSAGE;
  }

  if (text) {
    return text;
  }

  return STATUS_MESSAGES[status] ?? null;
};

/**
 * Read the message of a failed API call.
 * @param {unknown} error - Error thrown by `unwrap()`
 * @param {string} fallback - Message used when the API gave no reason
 * @returns {string} - Message for the user
 */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  const parsedError = ApiErrorMessageSchema.safeParse(error);

  return (parsedError.success && _joinMessages(parsedError.data.data)) || fallback;
};

const UNIQUE_FIELD_LABELS: Record<UniqueField, string> = {
  name: "Name",
  category_name: "Category name",
  code: "Code",
  email: "Email",
  role: "Role",
  username: "Username",
};

/**
 * Normalize a field value for comparison.
 * @param {string | null} [value] - Field value
 * @returns {string} - Trimmed lowercase text
 */
const _normalize = (value?: string | null): string => (value ?? "").trim().toLowerCase();

/**
 * Find a value that another record already uses. Values left unchanged on edit are ignored,
 * so old duplicates can still be updated or deactivated.
 * @param {UniqueRule} rule - Fields to compare
 * @param {UniqueRecord} body - Request body
 * @param {UniqueRecord[]} records - Existing records
 * @returns {string | null} - Message for the user, or null when nothing is duplicated
 */
export const findDuplicateMessage = (rule: UniqueRule, body: UniqueRecord, records: UniqueRecord[]): string | null => {
  const currentRecord = records.find((record) => rule.id && record.id === rule.id);
  const duplicateField = rule.fields.find((field) => {
    const value = _normalize(body[field]);

    if (!value || value === _normalize(currentRecord?.[field])) {
      return false;
    }

    return records.some((record) => record !== currentRecord && _normalize(record[field]) === value);
  });

  if (!duplicateField) {
    return null;
  }

  return `${UNIQUE_FIELD_LABELS[duplicateField]} "${body[duplicateField]?.trim()}" already exists. Please use a different one.`;
};
