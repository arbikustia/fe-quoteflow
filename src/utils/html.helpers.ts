/**
 * Get the plain text of editor HTML, with blocks separated by a space.
 * @param {string} html - Editor HTML
 * @returns {string} Trimmed text
 */
export const getHtmlText = (html: string): string => {
  const spacedHtml = html.replace(/<(p|li|h\d)\b/g, " $&");
  const text = new DOMParser().parseFromString(spacedHtml, "text/html").body.textContent ?? "";

  return text.replace(/\s+/g, " ").trim();
};
