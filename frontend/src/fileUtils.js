/* =========================================================
   Local file handling in the browser (no server involved):
   - export data to CSV / JSON files   (Blob + download link)
   - import clients from CSV / JSON    (FileReader)
   - preview images before uploading   (FileReader -> data URL)
   ========================================================= */
import { saveBlob } from "./api";

// one CSV cell: wrap in quotes and double any quotes inside
function csvCell(value) {
  const text = value === undefined || value === null ? "" : String(value);
  return '"' + text.replace(/"/g, '""') + '"';
}

// rows: array of objects, columns: [{ key: "name", label: "Name" }]
export function exportCSV(rows, columns, filename) {
  const header = columns.map((c) => csvCell(c.label)).join(",");
  const lines = rows.map((row) => columns.map((c) => csvCell(row[c.key])).join(","));
  const csv = [header, ...lines].join("\n");
  saveBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), filename);
}

export function exportJSON(data, filename) {
  const json = JSON.stringify(data, null, 2);
  saveBlob(new Blob([json], { type: "application/json" }), filename);
}

// reads a file chosen with <input type="file"> as text
export function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the file " + file.name));
    reader.readAsText(file);
  });
}

// reads an image as a data URL so it can be shown in <img src> before uploading
export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the file " + file.name));
    reader.readAsDataURL(file);
  });
}

// splits one CSV line, keeping commas that are inside quotes
function splitCsvLine(line) {
  const cells = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && inQuotes && line[i + 1] === '"') {
      current += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      cells.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells.map((c) => c.trim());
}

// CSV text -> array of objects. The first line is the header.
export function parseCSV(text) {
  const lines = text.replace(/\r/g, "").split("\n").filter((line) => line.trim() !== "");
  if (lines.length < 2) throw new Error("The CSV file has no data rows");
  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line) => {
    const cells = splitCsvLine(line);
    const row = {};
    headers.forEach((h, i) => (row[h] = cells[i] || ""));
    return row;
  });
}

// CSV or JSON file -> array of client objects for POST /api/clients
export async function readClientsFile(file) {
  const text = await readFileAsText(file);
  let rows;
  if (file.name.toLowerCase().endsWith(".json")) {
    try {
      rows = JSON.parse(text);
    } catch {
      throw new Error("The JSON file is not valid");
    }
    if (!Array.isArray(rows)) throw new Error("The JSON file must contain a list of clients");
  } else if (file.name.toLowerCase().endsWith(".csv")) {
    rows = parseCSV(text);
  } else {
    throw new Error("Please choose a .csv or .json file");
  }

  // accepts both our own export format and simple files with name/phone/email/city columns
  return rows.map((row) => ({
    name: row.name || row.Name || "",
    phone: row.phone || row.Phone || "",
    email: row.email || row.Email || "",
    notes: row.notes || row.Notes || "",
    address: row.address && typeof row.address === "object"
      ? row.address
      : { city: row.city || row.City || "", state: row.state || row.State || "", pincode: row.pincode || row.Pincode || "" },
  }));
}
