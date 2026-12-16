/**
 * Save text as a file from the browser. A UTF-8 byte-order mark is added to CSV so Excel shows
 * ₹ and non-English names correctly.
 */
export const downloadText = (
  filename: string,
  text: string,
  type = "text/csv;charset=utf-8",
): void => {
  const body = type.startsWith("text/csv") ? `\uFEFF${text}` : text;
  const url = URL.createObjectURL(new Blob([body], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};
