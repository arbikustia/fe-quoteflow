/**
 * Download a blob object URL as a file, then release the URL.
 * @param {string} objectUrl - Blob object URL
 * @param {string} fileName - File name with extension
 * @returns {void}
 */
export const downloadObjectUrl = (objectUrl: string, fileName: string): void => {
  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(objectUrl);
};
