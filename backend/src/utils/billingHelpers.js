const { buildDocumentPdf, formatDate } = require("../services/pdf.service");

const ITEM_FIELDS = ["description", "room", "quantity", "unit", "rate"];

// Keeps only known fields on each line item sent from the frontend
const cleanItems = (items) => {
  if (!Array.isArray(items)) return items;
  return items.map((item) => {
    const clean = {};
    ITEM_FIELDS.forEach((field) => {
      if (item[field] !== undefined && item[field] !== "") clean[field] = item[field];
    });
    return clean;
  });
};

const addressLines = (party) => {
  const address = party?.address || {};
  return [
    address.street,
    [address.city, address.state, address.pincode].filter(Boolean).join(", "),
    party?.phone && `Phone: ${party.phone}`,
    party?.email && `Email: ${party.email}`,
  ];
};

// Expects quotation.client and quotation.project to be populated
const quotationPdf = (quotation) =>
  buildDocumentPdf({
    title: "QUOTATION",
    number: quotation.quoteNumber,
    meta: [
      ["Date", formatDate(quotation.issueDate)],
      ["Project", quotation.project?.title || "-"],
    ],
    party: { heading: "Quotation for", name: quotation.client?.name || "-", lines: addressLines(quotation.client) },
    items: quotation.items,
    totals: quotation,
    notes: quotation.notes,
    terms: quotation.terms,
  });

module.exports = { cleanItems, quotationPdf };
