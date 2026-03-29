import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDate, formatCurrency } from "./dateUtils";

export const exportToExcel = (receipts) => {
  const data = receipts.map((r) => ({
    "Product Name": r.productName,
    Store: r.store,
    Category: r.category,
    Price: r.price,
    Currency: r.currency || "₹",
    "Purchase Date": formatDate(r.purchaseDate),
    "Warranty Expiry": formatDate(r.warrantyExpiry),
    "Return Deadline": formatDate(r.returnDeadline),
    Notes: r.notes || "",
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();

  // Column widths
  ws["!cols"] = [
    { wch: 30 }, { wch: 18 }, { wch: 15 }, { wch: 10 },
    { wch: 8 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 30 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, "Receipts");

  // Summary sheet
  const categories = {};
  receipts.forEach((r) => {
    categories[r.category] = (categories[r.category] || 0) + (r.price || 0);
  });
  const summaryData = Object.entries(categories).map(([cat, total]) => ({
    Category: cat,
    "Total Spent": total,
    "Receipt Count": receipts.filter((r) => r.category === cat).length,
  }));
  const ws2 = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, ws2, "Summary");

  XLSX.writeFile(wb, `SmartReceiptVault_${new Date().toISOString().split("T")[0]}.xlsx`);
};

export const exportToPDF = (receipts) => {
  const doc = new jsPDF();

  // Header
  doc.setFillColor(108, 99, 255);
  doc.rect(0, 0, 210, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("Smart Receipt Vault", 14, 13);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Export Date: ${formatDate(new Date().toISOString())}  |  Total: ${receipts.length} receipts`, 14, 22);

  // Stats row
  const totalVal = receipts.reduce((s, r) => s + (r.price || 0), 0);
  doc.setFillColor(245, 197, 24);
  doc.roundedRect(14, 32, 55, 16, 2, 2, "F");
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(8);
  doc.text("TOTAL VALUE", 16, 38);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text(`₹${totalVal.toLocaleString("en-IN")}`, 16, 45);

  doc.setFillColor(0, 214, 143);
  doc.roundedRect(74, 32, 55, 16, 2, 2, "F");
  doc.text("RECEIPTS", 76, 38);
  doc.text(`${receipts.length}`, 76, 45);

  const active = receipts.filter((r) => r.warrantyExpiry && new Date(r.warrantyExpiry) > new Date()).length;
  doc.setFillColor(108, 99, 255);
  doc.roundedRect(134, 32, 55, 16, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.text("ACTIVE WARRANTIES", 136, 38);
  doc.text(`${active}`, 136, 45);

  // Table
  doc.setTextColor(0, 0, 0);
  autoTable(doc, {
    startY: 54,
    head: [["Product", "Store", "Category", "Price", "Purchase Date", "Warranty Expiry"]],
    body: receipts.map((r) => [
      r.productName,
      r.store,
      r.category,
      formatCurrency(r.price, r.currency),
      formatDate(r.purchaseDate),
      formatDate(r.warrantyExpiry),
    ]),
    headStyles: { fillColor: [108, 99, 255], textColor: 255, fontSize: 9, fontStyle: "bold" },
    bodyStyles: { fontSize: 8, textColor: [50, 50, 80] },
    alternateRowStyles: { fillColor: [245, 245, 252] },
    columnStyles: { 0: { cellWidth: 50 }, 3: { halign: "right" } },
    margin: { left: 14, right: 14 },
  });

  doc.save(`SmartReceiptVault_${new Date().toISOString().split("T")[0]}.pdf`);
};