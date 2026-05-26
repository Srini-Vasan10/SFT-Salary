import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Slips } from "../lib/api";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Search, Download, Trash2, Eye, FileSpreadsheet } from "lucide-react";
import { formatINR } from "../lib/words";
import { downloadSlipPdf, exportSlipsExcel } from "../lib/pdf";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import SlipPreview from "../components/SlipPreview";
import { toast } from "sonner";

export default function SlipHistory() {
  const { company } = useOutletContext();
  const [list, setList] = useState([]);
  const [q, setQ] = useState("");
  const [view, setView] = useState(null);

  const load = () => Slips.list().then(setList);
  useEffect(() => { load(); }, []);

  const filtered = list.filter((s) => {
    const x = q.toLowerCase();
    return !x || s.employee_name.toLowerCase().includes(x) || (s.month_label||"").toLowerCase().includes(x);
  });

  const onDelete = async (s) => {
    await Slips.remove(s.id);
    toast.success("Slip deleted");
    load();
  };

  return (
    <div className="space-y-6" data-testid="slips-page">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="overline">Archive</div>
          <h1 className="font-display font-black text-3xl lg:text-4xl tracking-tight mt-1">Slip History</h1>
        </div>
        <Button variant="outline" onClick={() => exportSlipsExcel(filtered)} data-testid="export-slips-excel">
          <FileSpreadsheet className="h-4 w-4 mr-2" /> Excel
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by name or month…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              data-testid="slip-search"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50">
              <tr className="text-left">
                <th className="px-4 py-3">Month</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3 text-right">Working Days</th>
                <th className="px-4 py-3 text-right">Gross</th>
                <th className="px-4 py-3 text-right">Deductions</th>
                <th className="px-4 py-3 text-right">Net</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-muted-foreground">No slips yet.</td></tr>
              ) : filtered.map((s) => (
                <tr key={s.id} className="border-t border-border" data-testid={`slip-row-${s.id}`}>
                  <td className="px-4 py-3">{s.month_label}</td>
                  <td className="px-4 py-3 font-medium">{s.employee_name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{s.designation}</td>
                  <td className="px-4 py-3 text-right font-mono-num">{s.working_days}</td>
                  <td className="px-4 py-3 text-right font-mono-num">₹{formatINR(s.gross_earnings)}</td>
                  <td className="px-4 py-3 text-right font-mono-num">₹{formatINR(s.total_deductions)}</td>
                  <td className="px-4 py-3 text-right font-mono-num font-bold text-primary">₹{formatINR(s.net_salary)}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Button variant="ghost" size="icon" onClick={() => setView(s)} data-testid={`view-${s.id}`}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => downloadSlipPdf(s, company)} data-testid={`pdf-${s.id}`}>
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => onDelete(s)} data-testid={`del-${s.id}`}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0">
          <DialogHeader className="px-6 pt-5">
            <DialogTitle className="font-display">Salary Slip</DialogTitle>
          </DialogHeader>
          <div className="p-6 pt-2">
            {view && <SlipPreview slip={view} company={company} />}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
