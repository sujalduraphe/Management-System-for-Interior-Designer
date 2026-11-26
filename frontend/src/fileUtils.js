import { saveBlob } from "./api";

function csvCell(value) {
  const text = value === undefined || value === null ? "" : String(value);
  return '"' + text.replace(/"/g, '""') + '"';
}

// Export to CSV
export function exportCSV(rows, columns, filename) {
  const header = columns.map((c) => csvCell(c.label)).join(",");
  const lines = rows.map((row) => columns.map((c) => csvCell(row[c.key])).join(","));
  const csv = [header, ...lines].join("\n");
  saveBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), filename);
}

// Export to JSON
export function exportJSON(data, filename) {
  const json = JSON.stringify(data, null, 2);
  saveBlob(new Blob([json], { type: "application/json" }), filename);
}

// Read a local file
export function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the file " + file.name));
    reader.readAsText(file);
  });
}

export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the file " + file.name));
    reader.readAsDataURL(file);
  });
}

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

// Import clients from CSV or JSON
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
