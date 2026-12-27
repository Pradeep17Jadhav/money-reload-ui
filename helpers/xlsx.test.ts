import { deflateRawSync, inflateRawSync } from "node:zlib";
import { readXlsxRows } from "@/helpers/xlsx";
import { parseHoldingsRows } from "@/sdk/finance/stocks";

const nodeInflate = async (data: Uint8Array) =>
  new Uint8Array(inflateRawSync(data));

/** Builds a zip archive; `stored` parts are kept uncompressed (method 0). */
const buildZip = (files: Record<string, string>, stored: string[] = []) => {
  const encoder = new TextEncoder();
  const locals: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;
  Object.entries(files).forEach(([name, text]) => {
    const nameBytes = encoder.encode(name);
    const plain = encoder.encode(text);
    const method = stored.includes(name) ? 0 : 8;
    const data = method === 0 ? plain : new Uint8Array(deflateRawSync(plain));

    const local = new Uint8Array(30 + nameBytes.length + data.length);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(8, method, true);
    localView.setUint32(18, data.length, true);
    localView.setUint32(22, plain.length, true);
    localView.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);
    local.set(data, 30 + nameBytes.length);

    const entry = new Uint8Array(46 + nameBytes.length);
    const entryView = new DataView(entry.buffer);
    entryView.setUint32(0, 0x02014b50, true);
    entryView.setUint16(10, method, true);
    entryView.setUint32(20, data.length, true);
    entryView.setUint32(24, plain.length, true);
    entryView.setUint16(28, nameBytes.length, true);
    entryView.setUint32(42, offset, true);
    entry.set(nameBytes, 46);

    locals.push(local);
    directory.push(entry);
    offset += local.length;
  });
  const directorySize = directory.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, directory.length, true);
  endView.setUint16(10, directory.length, true);
  endView.setUint32(12, directorySize, true);
  endView.setUint32(16, offset, true);

  const parts = [...locals, ...directory, end];
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  parts.forEach((part) => {
    out.set(part, at);
    at += part.length;
  });
  return out.buffer;
};

const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const RELS_NS =
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

const sharedStrings = (values: string[]) =>
  `<sst ${NS}>${values.map((value) => `<si><t>${value}</t></si>`).join("")}</sst>`;

/** A Zerodha Console style sheet: title rows, then the header, then holdings. */
const ZERODHA_FILES = {
  "xl/workbook.xml": `<workbook ${NS} ${RELS_NS}><sheets><sheet name="Equity" sheetId="1" r:id="rId3"/><sheet name="Mutual Funds" sheetId="2" r:id="rId4"/></sheets></workbook>`,
  "xl/_rels/workbook.xml.rels": `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId4" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Target="worksheets/sheet1.xml"/></Relationships>`,
  "xl/sharedStrings.xml": sharedStrings([
    "Client ID",
    "Symbol",
    "ISIN",
    "Quantity Available",
    "Average Price",
    "RELIANCE",
    "INFY-EQ",
  ]),
  "xl/worksheets/sheet1.xml": `<worksheet ${NS}><sheetData>
    <row r="2"><c r="B2" t="s"><v>0</v></c><c r="C2" t="inlineStr"><is><t>AB1234</t></is></c></row>
    <row r="5"><c r="B5" t="s"><v>1</v></c><c r="C5" t="s"><v>2</v></c><c r="D5" t="s"><v>3</v></c><c r="E5" t="s"><v>4</v></c></row>
    <row r="6"><c r="B6" t="s"><v>5</v></c><c r="C6" t="str"><v>INE002A01018</v></c><c r="D6"><v>15</v></c><c r="E6"><v>2033.3333</v></c></row>
    <row r="7"><c r="B7" t="s"><v>6</v></c><c r="D7"><v>8</v></c><c r="E7"><v>1800</v></c></row>
  </sheetData></worksheet>`,
  "xl/worksheets/sheet2.xml": `<worksheet ${NS}><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>wrong sheet</t></is></c></row></sheetData></worksheet>`,
};

describe("readXlsxRows", () => {
  it("reads the first sheet in workbook order with shared and inline strings", async () => {
    const rows = await readXlsxRows(buildZip(ZERODHA_FILES), nodeInflate);
    expect(rows[0]).toEqual(["", "Client ID", "AB1234"]);
    expect(rows[1]).toEqual([
      "",
      "Symbol",
      "ISIN",
      "Quantity Available",
      "Average Price",
    ]);
    expect(rows[2]).toEqual([
      "",
      "RELIANCE",
      "INE002A01018",
      "15",
      "2033.3333",
    ]);
  });

  it("reads the sheet named in the request instead of the first one", async () => {
    const rows = await readXlsxRows(
      buildZip(ZERODHA_FILES),
      nodeInflate,
      /mutual\s*fund/i,
    );
    expect(rows).toEqual([["wrong sheet"]]);
  });

  it("turns a Zerodha holdings sheet into import rows", async () => {
    const rows = await readXlsxRows(buildZip(ZERODHA_FILES), nodeInflate);
    expect(parseHoldingsRows(rows)).toEqual({
      recognised: true,
      skippedLines: [],
      rows: [
        { symbol: "RELIANCE", quantity: 15, price: 203333 },
        { symbol: "INFY-EQ", quantity: 8, price: 180000 },
      ],
    });
  });

  it("reads uncompressed parts and falls back to sheet1 without a workbook", async () => {
    const files = {
      "xl/worksheets/sheet1.xml": `<worksheet ${NS}><sheetData><row><c t="inlineStr"><is><t>Symbol</t></is></c><c><v>1</v></c></row></sheetData></worksheet>`,
    };
    const rows = await readXlsxRows(
      buildZip(files, ["xl/worksheets/sheet1.xml"]),
      nodeInflate,
    );
    expect(rows).toEqual([["Symbol", "1"]]);
  });

  it("rejects a file that is not a zip", async () => {
    await expect(
      readXlsxRows(
        new TextEncoder().encode("Symbol,Qty\n").buffer as ArrayBuffer,
        nodeInflate,
      ),
    ).rejects.toThrow("not an Excel");
  });
});
