/** Matches every non-digit character. */
export const NON_DIGIT_PATTERN = /\D/g;

/** Matches a phone number of 6–15 digits. */
export const PHONE_NUMBER_PATTERN = /^\d{6,15}$/;

/** Host of an uploaded image URL. */
export const IMAGE_HOST_PATTERN = /^https?:\/\/[^/]+(?=\/api\/image\/)/;
