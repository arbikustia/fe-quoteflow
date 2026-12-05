import apiClient from "@/libs/api/ApiClient/ApiClient";

import { IMAGE_HOST_PATTERN } from "@/constants/regex.constant";

/**
 * Point an uploaded image at the current API host; older records still store a retired domain.
 * @param {string | null} url - Stored image URL
 * @returns {string | null} - URL on the current API host
 */
export const toServedImageUrl = (url: string | null): string | null =>
  url && url.replace(IMAGE_HOST_PATTERN, apiClient.defaults.baseURL ?? "$&");
