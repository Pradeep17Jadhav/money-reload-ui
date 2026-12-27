/**
 * Minimal reader for the first worksheet of an Excel (.xlsx) file, enough for broker holdings
 * exports such as Zerodha Console's. An .xlsx file is a zip of XML parts; this reads the zip
 * directory, inflates the parts it needs and returns the sheet as rows of cell text.
 *
 * No formulas, styles or dates are interpreted: a cell is its stored value (shared string,
 * inline string or number) as text.
 */

/** Turns raw-deflate bytes into the original bytes. */
export type Inflate = (data: Uint8Array) => Promise<Uint8Array>;

const browserInflate: Inflate = async (data) => {
  if (typeof DecompressionStream === "undefined") {
    throw new Error(
      "This browser cannot open Excel files. Save the file as CSV.",
    );
  }
  const stream = new Blob([data as BlobPart])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
};

type ZipEntry = { method: number; size: number; offset: number };

const END_OF_DIRECTORY = 0x06054b50;
const DIRECTORY_ENTRY = 0x02014b50;
const LOCAL_HEADER = 0x04034b50;

const readDirectory = (view: DataView): Map<string, ZipEntry> => {
  let end = -1;
  for (let at = view.byteLength - 22; at >= 0; at -= 1) {
    if (view.getUint32(at, true) === END_OF_DIRECTORY) {
      end = at;
      break;
    }
  }
  if (end < 0) throw new Error("This is not an Excel (.xlsx) file.");

  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const decoder = new TextDecoder();
  const entries = new Map<string, ZipEntry>();
  for (let index = 0; index < count; index += 1) {
    if (view.getUint32(at, true) !== DIRECTORY_ENTRY) break;
    const nameLength = view.getUint16(at + 28, true);
    const extraLength = view.getUint16(at + 30, true);
    const commentLength = view.getUint16(at + 32, true);
    const name = decoder.decode(
      new Uint8Array(view.buffer, view.byteOffset + at + 46, nameLength),
    );
    entries.set(name, {
      method: view.getUint16(at + 10, true),
      size: view.getUint32(at + 20, true),
      offset: view.getUint32(at + 42, true),
    });
    at += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
};

const readEntry = async (
  view: DataView,
  entry: ZipEntry,
  inflate: Inflate,
): Promise<string> => {
  if (view.getUint32(entry.offset, true) !== LOCAL_HEADER) {
    throw new Error("This Excel file is damaged.");
  }
  const start =
    entry.offset +
    30 +
    view.getUint16(entry.offset + 26, true) +
    view.getUint16(entry.offset + 28, true);
  const raw = new Uint8Array(view.buffer, view.byteOffset + start, entry.size);
  if (entry.method === 0) return new TextDecoder().decode(raw);
  if (entry.method !== 8)
    throw new Error("This Excel file uses an unknown packing.");
  return new TextDecoder().decode(await inflate(raw));
};

const parseXml = (text: string) =>
  new DOMParser().parseFromString(text, "application/xml");

const elements = (node: Document | Element, name: string) =>
  Array.from(node.getElementsByTagNameNS("*", name));

const textOf = (node: Element) =>
  elements(node, "t")
    .map((part) => part.textContent ?? "")
    .join("");

/** "B12" → 1 (zero-based column). */
const columnIndex = (reference: string) => {
  const letters = /^[A-Z]+/.exec(reference)?.[0] ?? "";
  let index = 0;
  for (const letter of letters)
    index = index * 26 + (letter.charCodeAt(0) - 64);
  return index - 1;
};

/**
 * Zip path of a sheet: the first one in workbook order, or the first whose name matches
 * `sheetName`, falling back to sheet1 when the workbook cannot be read.
 */
const sheetPath = async (
  view: DataView,
  entries: Map<string, ZipEntry>,
  inflate: Inflate,
  sheetName?: RegExp,
) => {
  const fallback = "xl/worksheets/sheet1.xml";
  const workbook = entries.get("xl/workbook.xml");
  const rels = entries.get("xl/_rels/workbook.xml.rels");
  if (!workbook || !rels) return fallback;
  const sheets = elements(
    parseXml(await readEntry(view, workbook, inflate)),
    "sheet",
  );
  const sheet =
    (sheetName === undefined
      ? undefined
      : sheets.find((candidate) =>
          sheetName.test(candidate.getAttribute("name") ?? ""),
        )) ?? sheets[0];
  const relationId =
    sheet?.getAttribute("r:id") ??
    sheet?.getAttributeNS(
      "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
      "id",
    );
  const target = elements(
    parseXml(await readEntry(view, rels, inflate)),
    "Relationship",
  )
    .find((relation) => relation.getAttribute("Id") === relationId)
    ?.getAttribute("Target");
  if (!target) return fallback;
  return target.startsWith("/") ? target.slice(1) : `xl/${target}`;
};

/**
 * Rows of cell text from a worksheet of an .xlsx file: the one named by `sheetName` when it
 * matches, otherwise the first worksheet.
 */
export const readXlsxRows = async (
  file: ArrayBuffer,
  inflate: Inflate = browserInflate,
  sheetName?: RegExp,
): Promise<string[][]> => {
  const view = new DataView(file);
  const entries = readDirectory(view);

  const sheetEntry = entries.get(
    await sheetPath(view, entries, inflate, sheetName),
  );
  if (!sheetEntry) throw new Error("This Excel file has no worksheet.");

  const sharedEntry = entries.get("xl/sharedStrings.xml");
  const shared = sharedEntry
    ? elements(parseXml(await readEntry(view, sharedEntry, inflate)), "si").map(
        textOf,
      )
    : [];

  const sheet = parseXml(await readEntry(view, sheetEntry, inflate));
  return elements(sheet, "row").map((row) => {
    const cells: string[] = [];
    elements(row, "c").forEach((cell, position) => {
      const reference = cell.getAttribute("r");
      const index = reference ? columnIndex(reference) : position;
      const type = cell.getAttribute("t");
      const value = elements(cell, "v")[0]?.textContent ?? "";
      let text: string;
      if (type === "s") text = shared[Number(value)] ?? "";
      else if (type === "inlineStr") text = textOf(cell);
      else text = value;
      while (cells.length < index) cells.push("");
      cells[index] = text.trim();
    });
    return cells;
  });
};
