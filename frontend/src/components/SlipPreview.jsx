import { formatINR } from "../lib/words";
import { Factory } from "lucide-react";

export default function SlipPreview({ slip, company }) {
  if (!slip || !company) return null;
  return (
    <div className="slip-print-container rounded-lg overflow-hidden border border-border shadow-sm bg-white text-slate-900" data-testid="slip-preview">
      {/* Header */}
      <div className="bg-[#0B192C] text-white px-6 py-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-md bg-white/10 grid place-items-center">
          {company.logo_url ? (
            <img src={company.logo_url} alt="logo" className="w-10 h-10 object-contain" />
          ) : (
            <Factory className="h-6 w-6" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-display font-black text-xl leading-tight">{company.name}</div>
          <div className="text-[11px] text-slate-300 leading-snug">{company.address}</div>
          <div className="text-[11px] text-slate-300 mt-0.5">
            GSTIN: <span className="font-mono-num">{company.gstin}</span> · {company.phone} · {company.email}
          </div>
        </div>
      </div>

      {/* Title */}
      <div className="px-6 py-4 border-b border-slate-200 flex items-end justify-between">
        <div>
          <div className="text-[10px] tracking-[0.25em] uppercase text-slate-500">Salary Slip</div>
          <div className="font-display font-bold text-lg">{slip.month_label}</div>
        </div>
        <div className="text-right text-xs text-slate-500">
          <div>Generated: {new Date().toLocaleDateString("en-IN")}</div>
        </div>
      </div>

      {/* Employee */}
      <div className="grid grid-cols-2 gap-4 px-6 py-4 border-b border-slate-200 text-sm">
        <Row label="Employee Name" value={slip.employee_name} />
        <Row label="Employee ID" value={slip.employee_id} mono />
        <Row label="Designation" value={slip.designation} />
        <Row label="Department" value={slip.department} />
        <Row label="Working Days" value={slip.working_days} mono />
        <Row label="Per Day Salary" value={`₹${formatINR(slip.per_day_salary)}`} mono />
        <Row label="OT Hours" value={slip.ot_hours} mono />
        <Row label="OT Rate / Hour" value={`₹${formatINR(slip.ot_rate_per_hour)}`} mono />
      </div>

      {/* Earnings / Deductions */}
      <div className="grid grid-cols-2 gap-0 border-b border-slate-200">
        <div className="border-r border-slate-200">
          <div className="px-6 py-2 bg-slate-50 text-[10px] tracking-[0.2em] uppercase font-semibold text-slate-600">Earnings</div>
          <table className="w-full text-sm">
            <tbody>
              <LineRow label="Basic Salary" value={slip.basic_salary} />
              <LineRow label="OT Amount" value={slip.ot_amount} />
              <LineRow label="Bonus" value={slip.bonus} />
              <LineRow label="Other Allowance" value={slip.other_allowance} />
              <tr className="bg-slate-50 font-semibold">
                <td className="px-6 py-2">Gross Earnings</td>
                <td className="px-6 py-2 text-right font-mono-num">₹{formatINR(slip.gross_earnings)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div>
          <div className="px-6 py-2 bg-slate-50 text-[10px] tracking-[0.2em] uppercase font-semibold text-slate-600">Deductions</div>
          <table className="w-full text-sm">
            <tbody>
              <LineRow label="Advance" value={slip.advance} />
              <LineRow label="Food Deduction" value={slip.food_deduction} />
              <LineRow label="PF" value={slip.pf} />
              <LineRow label="ESI" value={slip.esi} />
              <tr className="bg-slate-50 font-semibold">
                <td className="px-6 py-2">Total Deductions</td>
                <td className="px-6 py-2 text-right font-mono-num">₹{formatINR(slip.total_deductions)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Net */}
      <div className="px-6 py-5 bg-[#0B192C] text-white flex items-center justify-between">
        <div>
          <div className="text-[10px] tracking-[0.25em] uppercase text-slate-300">Net Salary Payable</div>
          <div className="text-xs text-slate-300 italic mt-1 max-w-md">{slip.net_salary_words}</div>
        </div>
        <div className="font-display font-black text-3xl font-mono-num">₹{formatINR(slip.net_salary)}</div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 flex items-end justify-between text-xs text-slate-500">
        <span>This is a system-generated salary slip and does not require a signature.</span>
        <span className="text-right">
          <div className="h-8" />
          <span className="border-t border-slate-300 pt-1">{company.authorised_signatory || "Authorised Signatory"}</span>
        </span>
      </div>
    </div>
  );
}

const Row = ({ label, value, mono }) => (
  <div>
    <div className="text-[10px] tracking-[0.2em] uppercase text-slate-500">{label}</div>
    <div className={`text-sm font-medium ${mono ? "font-mono-num" : ""}`}>{value || "—"}</div>
  </div>
);

const LineRow = ({ label, value }) => (
  <tr className="border-b border-slate-100">
    <td className="px-6 py-2 text-slate-600">{label}</td>
    <td className="px-6 py-2 text-right font-mono-num">₹{formatINR(value)}</td>
  </tr>
);
