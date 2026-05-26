import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { formatINR } from "./words";

export const buildSlipPdf = (slip, company) => {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const w = doc.internal.pageSize.getWidth();

  // Header strip
  doc.setFillColor(11, 25, 44);
  doc.rect(0, 0, w, 90, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(company.name || "Company", 40, 38);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(company.address || "", 40, 56, { maxWidth: w - 220 });
  doc.text(`GSTIN: ${company.gstin || "-"}   |   Phone: ${company.phone || "-"}`, 40, 78);
  doc.text(`${company.website || ""}   |   ${company.email || ""}`, w - 40, 78, { align: "right" });

  // Title
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(`SALARY SLIP — ${slip.month_label || slip.month}`, 40, 120);

  // Employee block
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const left = [
    ["Employee Name", slip.employee_name],
    ["Employee ID", slip.employee_id?.slice?.(0, 12) || slip.employee_id],
    ["Designation", slip.designation],
    ["Department", slip.department],
  ];
  const right = [
    ["Working Days", String(slip.working_days)],
    ["Per Day Salary", `Rs. ${formatINR(slip.per_day_salary)}`],
    ["OT Hours", String(slip.ot_hours)],
    ["OT Rate / Hour", `Rs. ${formatINR(slip.ot_rate_per_hour)}`],
  ];
  let y = 140;
  left.forEach((row, i) => {
    doc.setFont("helvetica", "bold");
    doc.text(row[0] + ":", 40, y + i * 16);
    doc.setFont("helvetica", "normal");
    doc.text(String(row[1] || "-"), 150, y + i * 16);
  });
  right.forEach((row, i) => {
    doc.setFont("helvetica", "bold");
    doc.text(row[0] + ":", w / 2 + 20, y + i * 16);
    doc.setFont("helvetica", "normal");
    doc.text(String(row[1] || "-"), w / 2 + 140, y + i * 16);
  });

  autoTable(doc, {
    startY: 220,
    head: [["Earnings", "Amount (Rs.)", "Deductions", "Amount (Rs.)"]],
    body: [
      ["Basic Salary", formatINR(slip.basic_salary), "Advance", formatINR(slip.advance)],
      ["OT Amount", formatINR(slip.ot_amount), "Food Deduction", formatINR(slip.food_deduction)],
      ["Bonus", formatINR(slip.bonus), "PF", formatINR(slip.pf)],
      ["Other Allowance", formatINR(slip.other_allowance), "ESI", formatINR(slip.esi)],
      [
        { content: "Gross Earnings", styles: { fontStyle: "bold" } },
        { content: formatINR(slip.gross_earnings), styles: { fontStyle: "bold" } },
        { content: "Total Deductions", styles: { fontStyle: "bold" } },
        { content: formatINR(slip.total_deductions), styles: { fontStyle: "bold" } },
      ],
    ],
    theme: "grid",
    headStyles: { fillColor: [11, 25, 44], textColor: 255 },
    styles: { fontSize: 10, cellPadding: 6 },
    columnStyles: { 1: { halign: "right" }, 3: { halign: "right" } },
  });

  const finalY = doc.lastAutoTable.finalY + 20;
  doc.setFillColor(11, 25, 44);
  doc.rect(40, finalY, w - 80, 50, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("NET SALARY PAYABLE", 56, finalY + 22);
  doc.setFontSize(18);
  doc.text(`Rs. ${formatINR(slip.net_salary)}`, w - 56, finalY + 28, { align: "right" });
  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.text(slip.net_salary_words || "", 56, finalY + 42, { maxWidth: w - 220 });

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(
    "This is a system-generated salary slip and does not require a signature.",
    40,
    doc.internal.pageSize.getHeight() - 40
  );
  doc.text(company.authorised_signatory || "Authorised Signatory", w - 40, doc.internal.pageSize.getHeight() - 40, {
    align: "right",
  });

  return doc;
};

export const downloadSlipPdf = (slip, company) => {
  const doc = buildSlipPdf(slip, company);
  const safeName = (slip.employee_name || "employee").replace(/\s+/g, "_");
  doc.save(`SalarySlip_${safeName}_${slip.month}.pdf`);
};

export const exportSlipsExcel = (slips, filename = "salary_report.xlsx") => {
  const data = slips.map((s) => ({
    Month: s.month_label,
    "Employee ID": s.employee_id,
    Name: s.employee_name,
    Designation: s.designation,
    Department: s.department,
    "Working Days": s.working_days,
    "Per Day": s.per_day_salary,
    "Basic Salary": s.basic_salary,
    "OT Hours": s.ot_hours,
    "OT Amount": s.ot_amount,
    Bonus: s.bonus,
    "Other Allowance": s.other_allowance,
    "Gross Earnings": s.gross_earnings,
    Advance: s.advance,
    "Food Deduction": s.food_deduction,
    PF: s.pf,
    ESI: s.esi,
    "Total Deductions": s.total_deductions,
    "Net Salary": s.net_salary,
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Salary");
  XLSX.writeFile(wb, filename);
};

export const exportEmployeesExcel = (rows) => {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Employees");
  XLSX.writeFile(wb, "employees.xlsx");
};

export const exportReportPdf = (title, columns, rows) => {
  const doc = new jsPDF({ unit: "pt", format: "a4", orientation: "landscape" });
  doc.setFontSize(14);
  doc.text(title, 40, 40);
  autoTable(doc, {
    startY: 60,
    head: [columns],
    body: rows,
    theme: "grid",
    headStyles: { fillColor: [11, 25, 44] },
    styles: { fontSize: 9 },
  });
  doc.save(`${title.replace(/\s+/g, "_")}.pdf`);
};
