import { saveBlob } from "./api";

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

// Import clients from JSON
export async function readClientsFile(file) {
  const text = await readFileAsText(file);
  let rows;
  if (!file.name.toLowerCase().endsWith(".json")) throw new Error("Please choose a .json file");
  try {
    rows = JSON.parse(text);
  } catch {
    throw new Error("The JSON file is not valid");
  }
  if (!Array.isArray(rows)) throw new Error("The JSON file must contain a list of clients");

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
