const PDFDocument = require("pdfkit");

// default pdfkit fonts don't have the ₹ symbol
const money = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-";

const COLUMNS = [
  { key: "index", label: "#", x: 50, width: 20 },
  { key: "description", label: "Description", x: 72, width: 210 },
  { key: "quantity", label: "Qty", x: 285, width: 45, align: "right" },
  { key: "unit", label: "Unit", x: 338, width: 45 },
  { key: "rate", label: "Rate", x: 385, width: 75, align: "right" },
  { key: "amount", label: "Amount", x: 465, width: 80, align: "right" },
];

const drawTableHeader = (doc, y) => {
  doc.rect(50, y - 4, 495, 20).fill("#1c1917");
  doc.fillColor("#fafaf9").font("Helvetica-Bold").fontSize(9);
  COLUMNS.forEach((col) => doc.text(col.label, col.x, y, { width: col.width, align: col.align || "left" }));
  doc.fillColor("#1f2937").font("Helvetica");
  return y + 22;
};

const buildDocumentPdf = (data) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Company header
    doc.font("Helvetica-Bold").fontSize(18).text(process.env.COMPANY_NAME || "Interior Studio", 50, 50);
    doc.font("Helvetica").fontSize(9).fillColor("#57534e");
    [process.env.COMPANY_ADDRESS, process.env.COMPANY_PHONE, process.env.COMPANY_EMAIL]
      .filter(Boolean)
      .forEach((line) => doc.text(line));
    if (process.env.COMPANY_GST) doc.text(`GSTIN: ${process.env.COMPANY_GST}`);

    doc.fillColor("#1f2937").font("Helvetica-Bold").fontSize(20).text(data.title, 300, 50, { width: 245, align: "right" });
    doc.font("Helvetica").fontSize(10).text(data.number, 300, 75, { width: 245, align: "right" });
    let metaY = 92;
    data.meta.forEach(([label, value]) => {
      doc.fontSize(9).fillColor("#57534e").text(`${label}: `, 300, metaY, { width: 165, align: "right" });
      doc.fillColor("#1f2937").text(value, 465, metaY, { width: 80, align: "right" });
      metaY += 14;
    });

    // Bill to block
    let y = Math.max(doc.y, metaY) + 20;
    doc.font("Helvetica-Bold").fontSize(10).text(data.party.heading, 50, y);
    doc.font("Helvetica").fontSize(10).text(data.party.name, 50, y + 14);
    doc.fontSize(9).fillColor("#57534e");
    data.party.lines.filter(Boolean).forEach((line) => doc.text(line));
    doc.fillColor("#1f2937");

    // Items table
    y = drawTableHeader(doc, doc.y + 20);
    data.items.forEach((item, index) => {
      const description = item.room ? `${item.description} (${item.room})` : item.description;
      const rowHeight = Math.max(doc.heightOfString(description, { width: 210 }), 12) + 8;
      if (y + rowHeight > 740) {
        doc.addPage();
        y = drawTableHeader(doc, 50);
      }
      const values = {
        index: String(index + 1),
        description,
        quantity: String(item.quantity),
        unit: item.unit,
        rate: money(item.rate).replace("Rs. ", ""),
        amount: money(item.amount).replace("Rs. ", ""),
      };
      doc.fontSize(9);
      COLUMNS.forEach((col) => doc.text(values[col.key], col.x, y, { width: col.width, align: col.align || "left" }));
      y += rowHeight;
      doc.moveTo(50, y - 4).lineTo(545, y - 4).strokeColor("#e7e5e4").stroke();
    });

    // Totals
    if (y > 650) {
      doc.addPage();
      y = 50;
    }
    const totals = data.totals;
    const rows = [["Subtotal", money(totals.subtotal)]];
    if (totals.discountAmount) rows.push([`Discount (${totals.discountPercent}%)`, `- ${money(totals.discountAmount)}`]);
    rows.push([`GST (${totals.taxRate}%)`, money(totals.taxAmount)]);
    rows.push(["Total", money(totals.total)]);

    y += 8;
    rows.forEach(([label, value]) => {
      const bold = ["Total", "Balance Due"].includes(label);
      doc.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(bold ? 11 : 9);
      doc.text(label, 330, y, { width: 130, align: "right" });
      doc.text(value, 465, y, { width: 80, align: "right" });
      y += bold ? 18 : 14;
    });

    // Notes and terms
    doc.font("Helvetica").fontSize(9);
    [["Notes", data.notes], ["Terms & Conditions", data.terms]].forEach(([heading, text]) => {
      if (!text) return;
      doc.moveDown(1.5);
      doc.font("Helvetica-Bold").text(heading, 50);
      doc.font("Helvetica").fillColor("#57534e").text(text, 50, doc.y, { width: 495 });
      doc.fillColor("#1f2937");
    });

    doc.fontSize(8).fillColor("#a8a29e").text("This is a computer generated document.", 50, 780, {
      width: 495,
      align: "center",
    });
    doc.end();
  });

const sendPdf = (res, buffer, filename) => {
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(buffer);
};

module.exports = { buildDocumentPdf, sendPdf, money, formatDate };
