const INDONESIAN_MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const DAY_MS = 86_400_000;

/**
 * Format date using Indonesian month and 24-hour time.
 * @param {string} dateString - Date string
 * @returns {string} Formatted date
 */
export const formatIndonesianDateTime = (dateString: string): string => {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return `${String(date.getDate()).padStart(2, "0")} ${INDONESIAN_MONTHS[date.getMonth()]} ${date.getFullYear()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};

/**
 * Count rental days in 24-hour periods. A started period counts as a full day, with a minimum of one day.
 * @param {string} [startAt] - Rental start date and time
 * @param {string} [endAt] - Rental end date and time
 * @returns {number} Number of rental days
 */
export const calculateRentalDays = (startAt?: string, endAt?: string): number => {
  const duration = startAt && endAt ? new Date(endAt).getTime() - new Date(startAt).getTime() : NaN;

  return Number.isNaN(duration) ? 1 : Math.max(1, Math.ceil(duration / DAY_MS));
};
