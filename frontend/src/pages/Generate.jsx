import { useEffect, useMemo, useState } from "react";
import { useOutletContext, Link } from "react-router-dom";
import { Employees, Slips } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { toast } from "sonner";
import { formatINR, numberToIndianWords } from "../lib/words";
import { downloadSlipPdf } from "../lib/pdf";
import SlipPreview from "../components/SlipPreview";
import { Printer, Download, Save, MessageCircle, Mail } from "lucide-react";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const defaultMonth = () => {
  const d = new Date();
  return { y: d.getFullYear(), m: d.getMonth() };
};

export default function Generate() {
  const { company } = useOutletContext();
  const [employees, setEmployees] = useState([]);
  const [empId, setEmpId] = useState("");
  const dm = defaultMonth();
  const [year, setYear] = useState(dm.y);
  const [monthIdx, setMonthIdx] = useState(dm.m);

  const [form, setForm] = useState({
    working_days: 26,
    ot_hours: 0,
    bonus: 0,
    other_allowance: 0,
    advance: 0,
    pf: 0,
    esi: 0,
    notes: "",
    per_day_salary: "",
    ot_rate_per_hour: "",
    food_rate_per_day: "",
  });
  const [savedSlip, setSavedSlip] = useState(null);

  useEffect(() => {
    Employees.list().then(setEmployees);
  }, []);

  const selected = employees.find((e) => e.id === empId);

  useEffect(() => {
    if (selected) {
      setForm((f) => ({
        ...f,
        per_day_salary: selected.per_day_salary,
        ot_rate_per_hour: selected.ot_rate_per_hour,
        food_rate_per_day: selected.food_rate_per_day,
      }));
    }
  }, [empId]); // eslint-disable-line

  const numbers = (v) => Number(v) || 0;

  const calc = useMemo(() => {
    const pd = numbers(form.per_day_salary);
    const ot = numbers(form.ot_rate_per_hour);
    const food = numbers(form.food_rate_per_day);
    const basic = numbers(form.working_days) * pd;
    const ot_amount = numbers(form.ot_hours) * ot;
    const food_deduction = food * numbers(form.working_days);
    const gross = basic + ot_amount + numbers(form.bonus) + numbers(form.other_allowance);
    const total_ded = numbers(form.advance) + food_deduction + numbers(form.pf) + numbers(form.esi);
    const net = gross - total_ded;
    return {
      basic_salary: round2(basic),
      ot_amount: round2(ot_amount),
      food_deduction: round2(food_deduction),
      gross_earnings: round2(gross),
      total_deductions: round2(total_ded),
      net_salary: round2(net),
      net_salary_words: numberToIndianWords(net),
    };
  }, [form]);

  const slipPreview = selected && {
    employee_id: selected.employee_id,
    employee_name: selected.name,
    designation: selected.designation,
    department: selected.department,
    month: `${year}-${String(monthIdx + 1).padStart(2, "0")}`,
    month_label: `${MONTHS[monthIdx]} ${year}`,
    working_days: numbers(form.working_days),
    per_day_salary: numbers(form.per_day_salary),
    ot_hours: numbers(form.ot_hours),
    ot_rate_per_hour: numbers(form.ot_rate_per_hour),
    food_rate_per_day: numbers(form.food_rate_per_day),
    bonus: numbers(form.bonus),
    other_allowance: numbers(form.other_allowance),
    advance: numbers(form.advance),
    pf: numbers(form.pf),
    esi: numbers(form.esi),
    ...calc,
  };

  const saveSlip = async () => {
    if (!selected) {
      toast.error("Select an employee first");
      return;
    }
    try {
      const payload = {
        employee_id: selected.id,
        month: `${year}-${String(monthIdx + 1).padStart(2, "0")}`,
        month_label: `${MONTHS[monthIdx]} ${year}`,
        working_days: numbers(form.working_days),
        ot_hours: numbers(form.ot_hours),
        bonus: numbers(form.bonus),
        other_allowance: numbers(form.other_allowance),
        advance: numbers(form.advance),
        pf: numbers(form.pf),
        esi: numbers(form.esi),
        notes: form.notes,
        per_day_salary: numbers(form.per_day_salary),
        ot_rate_per_hour: numbers(form.ot_rate_per_hour),
        food_rate_per_day: numbers(form.food_rate_per_day),
      };
      const s = await Slips.create(payload);
      setSavedSlip(s);
      toast.success("Salary slip saved");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Failed to save slip");
    }
  };

  const onPrint = () => window.print();
  const onPdf = () => {
    const slip = savedSlip || slipPreview;
    if (!slip) return;
    downloadSlipPdf(slip, company);
  };

  const onWhatsapp = () => {
    if (!slipPreview) return;
    const text = encodeURIComponent(
      `Salary Slip — ${slipPreview.month_label}\nEmployee: ${slipPreview.employee_name} (${slipPreview.employee_id})\nGross: ₹${formatINR(slipPreview.gross_earnings)}\nDeductions: ₹${formatINR(slipPreview.total_deductions)}\nNet Salary: ₹${formatINR(slipPreview.net_salary)}\n${slipPreview.net_salary_words}\n— ${company.name}`
    );
    const phone = (selected?.mobile || "").replace(/\D/g, "");
    const url = phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
    window.open(url, "_blank");
  };

  const onEmail = () => {
    if (!slipPreview) return;
    const subj = encodeURIComponent(`Salary Slip — ${slipPreview.month_label} — ${slipPreview.employee_name}`);
    const body = encodeURIComponent(
      `Hello ${slipPreview.employee_name},\n\nPlease find your salary slip summary below.\n\nGross Earnings: ₹${formatINR(slipPreview.gross_earnings)}\nTotal Deductions: ₹${formatINR(slipPreview.total_deductions)}\nNet Salary: ₹${formatINR(slipPreview.net_salary)}\n${slipPreview.net_salary_words}\n\nRegards,\n${company.name}`
    );
    window.location.href = `mailto:?subject=${subj}&body=${body}`;
  };

  return (
    <div className="space-y-6" data-testid="generate-page">
      <div className="no-print">
        <div className="overline">Action</div>
        <h1 className="font-display font-black text-3xl lg:text-4xl tracking-tight mt-1">Generate Salary Slip</h1>
      </div>

      <div className="grid lg:grid-cols-5 gap-6 no-print">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display">Inputs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Employee</Label>
              {employees.length === 0 ? (
                <div className="text-sm text-muted-foreground border border-dashed border-border rounded-md p-3 mt-1">
                  No employees.{" "}
                  <Link to="/app/employees" className="text-primary underline">Add one</Link>
                </div>
              ) : (
                <Select value={empId} onValueChange={setEmpId}>
                  <SelectTrigger data-testid="select-employee"><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>
                    {employees.map((e) => (
                      <SelectItem key={e.id} value={e.id}>{e.employee_id} — {e.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Month</Label>
                <Select value={String(monthIdx)} onValueChange={(v) => setMonthIdx(Number(v))}>
                  <SelectTrigger data-testid="select-month"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MONTHS.map((m, i) => (<SelectItem key={m} value={String(i)}>{m}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Year</Label>
                <Input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} data-testid="input-year" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumField label="Working Days" value={form.working_days} onChange={(v) => setForm({ ...form, working_days: v })} testid="input-working-days" />
              <NumField label="Per Day Salary (₹)" value={form.per_day_salary} onChange={(v) => setForm({ ...form, per_day_salary: v })} testid="input-per-day-override" />
              <NumField label="OT Hours" value={form.ot_hours} onChange={(v) => setForm({ ...form, ot_hours: v })} testid="input-ot-hours" />
              <NumField label="OT Rate / Hour (₹)" value={form.ot_rate_per_hour} onChange={(v) => setForm({ ...form, ot_rate_per_hour: v })} />
              <NumField label="Food Rate / Day (₹)" value={form.food_rate_per_day} onChange={(v) => setForm({ ...form, food_rate_per_day: v })} />
              <NumField label="Advance (₹)" value={form.advance} onChange={(v) => setForm({ ...form, advance: v })} testid="input-advance" />
              <NumField label="Bonus (₹)" value={form.bonus} onChange={(v) => setForm({ ...form, bonus: v })} />
              <NumField label="Other Allowance (₹)" value={form.other_allowance} onChange={(v) => setForm({ ...form, other_allowance: v })} />
              <NumField label="PF (₹)" value={form.pf} onChange={(v) => setForm({ ...form, pf: v })} />
              <NumField label="ESI (₹)" value={form.esi} onChange={(v) => setForm({ ...form, esi: v })} />
            </div>

            <div className="pt-3 border-t border-border space-y-2">
              <SummaryRow label="Basic Salary" value={calc.basic_salary} />
              <SummaryRow label="OT Amount" value={calc.ot_amount} />
              <SummaryRow label="Food Deduction" value={calc.food_deduction} negative />
              <SummaryRow label="Gross Earnings" value={calc.gross_earnings} bold />
              <SummaryRow label="Total Deductions" value={calc.total_deductions} negative bold />
              <div className="flex justify-between items-end pt-2 border-t border-border">
                <span className="overline">Net Salary</span>
                <span className="font-display font-black text-2xl text-primary font-mono-num">
                  ₹{formatINR(calc.net_salary)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-3">
              <Button onClick={saveSlip} disabled={!selected} data-testid="save-slip-btn">
                <Save className="h-4 w-4 mr-2" /> Save Slip
              </Button>
              <Button variant="outline" onClick={onPdf} disabled={!selected} data-testid="download-pdf-btn">
                <Download className="h-4 w-4 mr-2" /> PDF
              </Button>
              <Button variant="outline" onClick={onPrint} disabled={!selected} data-testid="print-btn">
                <Printer className="h-4 w-4 mr-2" /> Print
              </Button>
              <Button variant="outline" onClick={onWhatsapp} disabled={!selected} data-testid="wa-share-btn">
                <MessageCircle className="h-4 w-4 mr-2" /> WhatsApp
              </Button>
              <Button variant="outline" onClick={onEmail} disabled={!selected} data-testid="email-share-btn">
                <Mail className="h-4 w-4 mr-2" /> Email
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-3">
          {slipPreview ? (
            <SlipPreview slip={slipPreview} company={company} />
          ) : (
            <Card>
              <CardContent className="py-20 text-center text-muted-foreground">
                Select an employee to preview the salary slip.
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Print-only block (full slip) */}
      {slipPreview && (
        <div className="hidden print:block">
          <SlipPreview slip={slipPreview} company={company} />
        </div>
      )}
    </div>
  );
}

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

const NumField = ({ label, value, onChange, testid }) => (
  <div>
    <Label className="text-xs">{label}</Label>
    <Input
      type="number"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      data-testid={testid}
    />
  </div>
);

const SummaryRow = ({ label, value, bold, negative }) => (
  <div className="flex justify-between text-sm">
    <span className={`${bold ? "font-semibold" : "text-muted-foreground"}`}>{label}</span>
    <span className={`font-mono-num ${bold ? "font-semibold" : ""} ${negative ? "text-destructive" : ""}`}>
      {negative ? "−" : ""}₹{formatINR(value)}
    </span>
  </div>
);
