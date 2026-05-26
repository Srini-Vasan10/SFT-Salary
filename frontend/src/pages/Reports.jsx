import { useEffect, useState } from "react";
import { Slips, Employees } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { Download, FileSpreadsheet } from "lucide-react";
import { formatINR } from "../lib/words";
import { exportSlipsExcel, exportReportPdf } from "../lib/pdf";

export default function Reports() {
  const [slips, setSlips] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [month, setMonth] = useState("ALL");

  useEffect(() => {
    Slips.list().then(setSlips);
    Employees.list().then(setEmployees);
  }, []);

  const months = Array.from(new Set(slips.map((s) => s.month))).sort().reverse();
  const filtered = month === "ALL" ? slips : slips.filter((s) => s.month === month);
  const monthLabel = month === "ALL" ? "All Months" : (slips.find((s) => s.month === month)?.month_label || month);

  const totals = filtered.reduce(
    (a, s) => ({
      gross: a.gross + (s.gross_earnings || 0),
      net: a.net + (s.net_salary || 0),
      ot: a.ot + (s.ot_amount || 0),
      adv: a.adv + (s.advance || 0),
      food: a.food + (s.food_deduction || 0),
      days: a.days + (s.working_days || 0),
    }),
    { gross: 0, net: 0, ot: 0, adv: 0, food: 0, days: 0 }
  );

  const exportMonthlyPdf = () => {
    const cols = ["EMP ID", "Name", "Designation", "Days", "Gross", "Deductions", "Net"];
    const rows = filtered.map((s) => [
      s.employee_id, s.employee_name, s.designation, s.working_days,
      `Rs. ${formatINR(s.gross_earnings)}`, `Rs. ${formatINR(s.total_deductions)}`, `Rs. ${formatINR(s.net_salary)}`,
    ]);
    exportReportPdf(`Monthly Salary Report - ${monthLabel}`, cols, rows);
  };

  const exportOtPdf = () => {
    const cols = ["EMP ID", "Name", "Designation", "Month", "OT Hours", "OT Rate", "OT Amount"];
    const rows = filtered
      .filter((s) => s.ot_hours > 0)
      .map((s) => [s.employee_id, s.employee_name, s.designation, s.month_label, s.ot_hours, `Rs. ${formatINR(s.ot_rate_per_hour)}`, `Rs. ${formatINR(s.ot_amount)}`]);
    exportReportPdf(`OT Report - ${monthLabel}`, cols, rows);
  };

  const exportAdvancePdf = () => {
    const cols = ["EMP ID", "Name", "Designation", "Month", "Advance"];
    const rows = filtered
      .filter((s) => s.advance > 0)
      .map((s) => [s.employee_id, s.employee_name, s.designation, s.month_label, `Rs. ${formatINR(s.advance)}`]);
    exportReportPdf(`Advance Report - ${monthLabel}`, cols, rows);
  };

  const exportAttendancePdf = () => {
    const cols = ["EMP ID", "Name", "Designation", "Month", "Working Days", "OT Hours"];
    const rows = filtered.map((s) => [s.employee_id, s.employee_name, s.designation, s.month_label, s.working_days, s.ot_hours]);
    exportReportPdf(`Attendance Report - ${monthLabel}`, cols, rows);
  };

  const empHistory = (empId) => slips.filter((s) => s.employee_id === empId);

  return (
    <div className="space-y-6" data-testid="reports-page">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="overline">Analytics</div>
          <h1 className="font-display font-black text-3xl lg:text-4xl tracking-tight mt-1">Reports</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Month</span>
          <Select value={month} onValueChange={setMonth}>
            <SelectTrigger className="w-[200px]" data-testid="reports-month-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Months</SelectItem>
              {months.map((m) => (
                <SelectItem key={m} value={m}>{slips.find((s) => s.month === m)?.month_label || m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Mini label="Slips" v={filtered.length} />
        <Mini label="Working Days" v={totals.days} />
        <Mini label="Gross" v={`₹${formatINR(totals.gross)}`} />
        <Mini label="OT Amount" v={`₹${formatINR(totals.ot)}`} />
        <Mini label="Advance" v={`₹${formatINR(totals.adv)}`} />
        <Mini label="Net" v={`₹${formatINR(totals.net)}`} />
      </div>

      <Tabs defaultValue="monthly">
        <TabsList data-testid="reports-tabs">
          <TabsTrigger value="monthly" data-testid="tab-monthly">Monthly</TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-history">Employee History</TabsTrigger>
          <TabsTrigger value="ot" data-testid="tab-ot">OT</TabsTrigger>
          <TabsTrigger value="advance" data-testid="tab-advance">Advance</TabsTrigger>
          <TabsTrigger value="attendance" data-testid="tab-attendance">Attendance</TabsTrigger>
        </TabsList>

        <TabsContent value="monthly">
          <Card>
            <CardHeader className="flex flex-row justify-between items-center">
              <CardTitle className="font-display">Monthly Salary — {monthLabel}</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => exportSlipsExcel(filtered)} data-testid="export-monthly-excel">
                  <FileSpreadsheet className="h-4 w-4 mr-2" /> Excel
                </Button>
                <Button variant="outline" size="sm" onClick={exportMonthlyPdf} data-testid="export-monthly-pdf">
                  <Download className="h-4 w-4 mr-2" /> PDF
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <ReportTable
                cols={["EMP ID", "Name", "Designation", "Days", "Gross", "Deductions", "Net"]}
                rows={filtered.map((s) => [
                  s.employee_id, s.employee_name, s.designation, s.working_days,
                  `₹${formatINR(s.gross_earnings)}`, `₹${formatINR(s.total_deductions)}`,
                  `₹${formatINR(s.net_salary)}`,
                ])}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="font-display">Employee Salary History</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {employees.length === 0 && <div className="text-muted-foreground text-sm">No employees.</div>}
              {employees.map((e) => {
                const list = empHistory(e.id);
                if (list.length === 0) return null;
                return (
                  <div key={e.id} className="border border-border rounded-lg overflow-hidden">
                    <div className="px-4 py-3 bg-secondary/50 flex justify-between">
                      <div>
                        <div className="font-semibold">{e.name}</div>
                        <div className="text-xs text-muted-foreground">{e.employee_id} · {e.designation}</div>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Total Paid: <span className="font-mono-num text-foreground font-bold">₹{formatINR(list.reduce((a, s) => a + s.net_salary, 0))}</span>
                      </div>
                    </div>
                    <ReportTable
                      cols={["Month", "Days", "Gross", "Deductions", "Net"]}
                      rows={list.map((s) => [s.month_label, s.working_days, `₹${formatINR(s.gross_earnings)}`, `₹${formatINR(s.total_deductions)}`, `₹${formatINR(s.net_salary)}`])}
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ot">
          <Card>
            <CardHeader className="flex flex-row justify-between items-center">
              <CardTitle className="font-display">OT Report — {monthLabel}</CardTitle>
              <Button variant="outline" size="sm" onClick={exportOtPdf} data-testid="export-ot-pdf">
                <Download className="h-4 w-4 mr-2" /> PDF
              </Button>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <ReportTable
                cols={["EMP ID", "Name", "Month", "OT Hours", "OT Rate", "OT Amount"]}
                rows={filtered.filter((s) => s.ot_hours > 0).map((s) => [
                  s.employee_id, s.employee_name, s.month_label, s.ot_hours,
                  `₹${formatINR(s.ot_rate_per_hour)}`, `₹${formatINR(s.ot_amount)}`,
                ])}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advance">
          <Card>
            <CardHeader className="flex flex-row justify-between items-center">
              <CardTitle className="font-display">Advance Report — {monthLabel}</CardTitle>
              <Button variant="outline" size="sm" onClick={exportAdvancePdf} data-testid="export-advance-pdf">
                <Download className="h-4 w-4 mr-2" /> PDF
              </Button>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <ReportTable
                cols={["EMP ID", "Name", "Designation", "Month", "Advance"]}
                rows={filtered.filter((s) => s.advance > 0).map((s) => [
                  s.employee_id, s.employee_name, s.designation, s.month_label, `₹${formatINR(s.advance)}`,
                ])}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance">
          <Card>
            <CardHeader className="flex flex-row justify-between items-center">
              <CardTitle className="font-display">Attendance Report — {monthLabel}</CardTitle>
              <Button variant="outline" size="sm" onClick={exportAttendancePdf} data-testid="export-attendance-pdf">
                <Download className="h-4 w-4 mr-2" /> PDF
              </Button>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <ReportTable
                cols={["EMP ID", "Name", "Designation", "Month", "Working Days", "OT Hours"]}
                rows={filtered.map((s) => [s.employee_id, s.employee_name, s.designation, s.month_label, s.working_days, s.ot_hours])}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

const Mini = ({ label, v }) => (
  <Card><CardContent className="p-4">
    <div className="overline text-[10px]">{label}</div>
    <div className="font-display font-black text-xl mt-1 font-mono-num">{v}</div>
  </CardContent></Card>
);

const ReportTable = ({ cols, rows }) => (
  <table className="w-full text-sm">
    <thead className="bg-secondary/40">
      <tr className="text-left">
        {cols.map((c) => (<th key={c} className="px-4 py-2 font-medium">{c}</th>))}
      </tr>
    </thead>
    <tbody>
      {rows.length === 0 ? (
        <tr><td colSpan={cols.length} className="text-center py-8 text-muted-foreground">No data.</td></tr>
      ) : rows.map((r, i) => (
        <tr key={i} className="border-t border-border">
          {r.map((c, j) => (<td key={j} className="px-4 py-2 font-mono-num">{c}</td>))}
        </tr>
      ))}
    </tbody>
  </table>
);
