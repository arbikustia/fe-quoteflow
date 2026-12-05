import { useState } from "react";
import { useNavigate } from "react-router-dom";

import type { ActivityLogData, ActivityLogListResponse, ActivityLogNavigation, ActivityLogPageData, ActivityLogPagination } from "./ActivityLog.type";

import { mapActivityLog, useGetActivityLogsQuery } from "@/services/activity-log.service";

/**
 * Get the activity log error message.
 * @param {boolean} hasError - Whether the request failed
 * @param {ActivityLogListResponse} [response] - Activity log response
 * @returns {string | null} - Error message
 */
const _getErrorMessage = (hasError: boolean, response?: ActivityLogListResponse): string | null => {
  if (response && !response.status) {
    return response.messages.join(" ") || "Activity log data is unavailable.";
  }

  return hasError ? "Unable to load activity logs." : null;
};

/**
 * Fetch activity logs and expose pagination state.
 * @returns {ActivityLogPagination} Activity log pagination state
 */
export const useActivityLogPagination = (): ActivityLogPagination => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchTerm, setSearchTermState] = useState("");
  const query = useGetActivityLogsQuery({ pageNumber: currentPage, pageSize, searchTerm });
  const response = query.data;
  const sourceData = response?.data ?? [];
  const pageData: ActivityLogPageData = {
    paginatedData: sourceData.map(mapActivityLog),
    totalPages: response?.total_pages ?? 0,
    totalCount: response?.total_count ?? 0,
  };
  const paginatedData: ActivityLogData[] = pageData.paginatedData;
  const errorMessage = _getErrorMessage(Boolean(query.error), response);

  /**
   * Change activity log page.
   * @param {number} page - Requested page
   * @returns {void} No return value
   */
  const goToPage = (page: number): void => setCurrentPage(Math.max(1, Math.min(page, pageData.totalPages)));

  /**
   * Change activity log page size.
   * @param {number} size - Requested page size
   * @returns {void} No return value
   */
  const changePageSize = (size: number): void => { setPageSize(size); setCurrentPage(1); };

  /**
   * Change activity log search term.
   * @param {string} value - Search query
   * @returns {void} No return value
   */
  const setSearchTerm = (value: string): void => { setSearchTermState(value); setCurrentPage(1); };

  return {
    currentPage,
    totalPages: pageData.totalPages,
    pageSize,
    paginatedData,
    totalCount: pageData.totalCount,
    isLoading: query.isLoading,
    errorMessage,
    isEmpty: !query.isLoading && !errorMessage && paginatedData.length === 0,
    goToPage,
    changePageSize,
    setSearchTerm,
  };
};

/**
 * Provide activity log navigation.
 * @returns {ActivityLogNavigation} Navigation callbacks
 */
export const useActivityLogNavigation = (): ActivityLogNavigation => {
  const navigate = useNavigate();
  /**
   * Navigate back to the previous page.
   * @returns {void} No return value
   */
  const onBack = (): void => { void navigate(-1); };

  return { onBack };
};
