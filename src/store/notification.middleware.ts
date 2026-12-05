import type { Middleware } from "@reduxjs/toolkit";
import { isFulfilled, isRejected } from "@reduxjs/toolkit";

import { getApiErrorMessage } from "@/libs/ApiRtkServices/apiRequest.util";

import { notify } from "@/components/Notification";

import { MUTATION_MESSAGES } from "./notification.config";
import type { MutationMessages } from "./notification.type";
import { FailedResponseSchema, MutationMetaSchema } from "./notification.type";

/**
 * Find the result messages of a mutation action.
 * @param {unknown} meta - Action meta
 * @returns {MutationMessages | undefined} - Messages, or undefined when the action is not announced
 */
const _getMutationMessages = (meta: unknown): MutationMessages | undefined => {
  const parsedMeta = MutationMetaSchema.safeParse(meta);

  return parsedMeta.success ? MUTATION_MESSAGES[parsedMeta.data.arg.endpointName] : undefined;
};

/**
 * Tell the user the result of an announced mutation.
 * @param {unknown} action - Dispatched action
 * @returns {void}
 */
const _announceResult = (action: unknown): void => {
  if (!isFulfilled(action) && !isRejected(action)) {
    return;
  }

  const messages = _getMutationMessages(action.meta);

  if (!messages) {
    return;
  }

  if (isRejected(action)) {
    notify("error", getApiErrorMessage(action.payload, messages.failure));

    return;
  }

  const failedResponse = FailedResponseSchema.safeParse(action.payload);

  if (failedResponse.success) {
    notify("error", getApiErrorMessage({ data: failedResponse.data.messages }, messages.failure));

    return;
  }

  notify("success", messages.success);
};

/**
 * Announce mutation results for every page.
 * @returns {ReturnType<Middleware>} - Redux middleware
 */
export const notificationMiddleware: Middleware = () => (next) => (action) => {
  _announceResult(action);

  return next(action);
};
