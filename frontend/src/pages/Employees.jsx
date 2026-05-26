import { useEffect, useState } from "react";
import { Employees as E } from "../lib/api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent } from "../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Search, Download } from "lucide-react";
import { toast } from "sonner";
import { formatINR } from "../lib/words";
import { exportEmployeesExcel } from "../lib/pdf";

const DESIGNATIONS = ["Welder", "Fitter", "Operator", "Supervisor", "Manager", "Helper", "Office Staff", "Site Engineer"];
const DEPARTMENTS = ["Production", "Office", "Site", "Quality", "Stores"];

const empty = {
  employee_id: "",
  name: "",
  designation: "Welder",
  department: "Production",
  mobile: "",
  joining_date: "",
  per_day_salary: 0,
  ot_rate_per_hour: 0,
  food_rate_per_day: 40,
  bank_account: "",
  pan: "",
  aadhaar: "",
  active: true,
};

export default function Employees() {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState("");
  const [filterDesig, setFilterDesig] = useState("ALL");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);

  const load = () => E.list().then(setList);
  useEffect(() => { load(); }, []);

  const filtered = list.filter((e) => {
    const q = search.toLowerCase();
    const matchQ = !q || e.name.toLowerCase().includes(q) || e.employee_id.toLowerCase().includes(q) || (e.mobile||"").includes(q);
    const matchD = filterDesig === "ALL" || e.designation === filterDesig;
    return matchQ && matchD;
  });

  const submit = async () => {
    try {
      if (!form.employee_id || !form.name) {
        toast.error("Employee ID and Name are required");
        return;
      }
      const payload = {
        ...form,
        per_day_salary: Number(form.per_day_salary) || 0,
        ot_rate_per_hour: Number(form.ot_rate_per_hour) || 0,
        food_rate_per_day: Number(form.food_rate_per_day) || 0,
      };
      if (editingId) {
        await E.update(editingId, payload);
        toast.success("Employee updated");
      } else {
        await E.create(payload);
        toast.success("Employee added");
      }
      setOpen(false);
      setForm(empty);
      setEditingId(null);
      load();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Failed");
    }
  };

  const onEdit = (e) => {
    setEditingId(e.id);
    setForm({ ...empty, ...e });
    setOpen(true);
  };

  const doDelete = async () => {
    await E.remove(confirmDel.id);
    toast.success("Employee deleted");
    setConfirmDel(null);
    load();
  };

  return (
    <div className="space-y-6" data-testid="employees-page">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="overline">Master Data</div>
          <h1 className="font-display font-black text-3xl lg:text-4xl tracking-tight mt-1">Employees</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => exportEmployeesExcel(list)}
            data-testid="employees-export-btn"
          >
            <Download className="h-4 w-4 mr-2" /> Excel
          </Button>
          <Button
            onClick={() => {
              setEditingId(null);
              setForm(empty);
              setOpen(true);
            }}
            data-testid="add-employee-btn"
          >
            <Plus className="h-4 w-4 mr-2" /> Add Employee
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, ID, mobile…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                data-testid="employee-search"
              />
            </div>
            <Select value={filterDesig} onValueChange={setFilterDesig}>
              <SelectTrigger className="w-[200px]" data-testid="filter-designation">
                <SelectValue placeholder="Designation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Designations</SelectItem>
                {DESIGNATIONS.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50">
              <tr className="text-left">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Designation</th>
                <th className="px-4 py-3 font-medium">Dept</th>
                <th className="px-4 py-3 font-medium">Mobile</th>
                <th className="px-4 py-3 font-medium text-right">Per Day</th>
                <th className="px-4 py-3 font-medium text-right">OT/hr</th>
                <th className="px-4 py-3 font-medium text-right">Food</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-muted-foreground">
                    No employees yet. Add the first one to begin.
                  </td>
                </tr>
              ) : (
                filtered.map((e) => (
                  <tr key={e.id} className="border-t border-border" data-testid={`employee-row-${e.employee_id}`}>
                    <td className="px-4 py-3 font-mono-num">{e.employee_id}</td>
                    <td className="px-4 py-3 font-medium">{e.name}</td>
                    <td className="px-4 py-3">{e.designation}</td>
                    <td className="px-4 py-3 text-muted-foreground">{e.department}</td>
                    <td className="px-4 py-3 font-mono-num">{e.mobile}</td>
                    <td className="px-4 py-3 text-right font-mono-num">₹{formatINR(e.per_day_salary)}</td>
                    <td className="px-4 py-3 text-right font-mono-num">₹{formatINR(e.ot_rate_per_hour)}</td>
                    <td className="px-4 py-3 text-right font-mono-num">₹{formatINR(e.food_rate_per_day)}</td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(e)}
                        data-testid={`edit-${e.employee_id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setConfirmDel(e)}
                        data-testid={`delete-${e.employee_id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="employee-dialog">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingId ? "Edit Employee" : "Add Employee"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Employee ID *</Label>
              <Input
                value={form.employee_id}
                onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                placeholder="EMP001"
                disabled={!!editingId}
                data-testid="input-employee-id"
              />
            </div>
            <div>
              <Label>Full Name *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                data-testid="input-name"
              />
            </div>
            <div>
              <Label>Designation</Label>
              <Select value={form.designation} onValueChange={(v) => setForm({ ...form, designation: v })}>
                <SelectTrigger data-testid="input-designation"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DESIGNATIONS.map((d) => (<SelectItem key={d} value={d}>{d}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Department</Label>
              <Select value={form.department} onValueChange={(v) => setForm({ ...form, department: v })}>
                <SelectTrigger data-testid="input-department"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((d) => (<SelectItem key={d} value={d}>{d}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Mobile</Label>
              <Input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} data-testid="input-mobile" />
            </div>
            <div>
              <Label>Joining Date</Label>
              <Input type="date" value={form.joining_date} onChange={(e) => setForm({ ...form, joining_date: e.target.value })} data-testid="input-joining-date" />
            </div>
            <div>
              <Label>Per Day Salary (₹)</Label>
              <Input type="number" value={form.per_day_salary} onChange={(e) => setForm({ ...form, per_day_salary: e.target.value })} data-testid="input-per-day" />
            </div>
            <div>
              <Label>OT Rate / Hour (₹)</Label>
              <Input type="number" value={form.ot_rate_per_hour} onChange={(e) => setForm({ ...form, ot_rate_per_hour: e.target.value })} data-testid="input-ot-rate" />
            </div>
            <div>
              <Label>Food Rate / Day (₹)</Label>
              <Input type="number" value={form.food_rate_per_day} onChange={(e) => setForm({ ...form, food_rate_per_day: e.target.value })} data-testid="input-food-rate" />
            </div>
            <div>
              <Label>Bank Account</Label>
              <Input value={form.bank_account} onChange={(e) => setForm({ ...form, bank_account: e.target.value })} />
            </div>
            <div>
              <Label>PAN</Label>
              <Input value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value })} />
            </div>
            <div>
              <Label>Aadhaar</Label>
              <Input value={form.aadhaar} onChange={(e) => setForm({ ...form, aadhaar: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit} data-testid="save-employee-btn">{editingId ? "Update" : "Add"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirmDel} onOpenChange={(o) => !o && setConfirmDel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete employee?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove {confirmDel?.name} ({confirmDel?.employee_id}). Generated slips are retained.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={doDelete} data-testid="confirm-delete">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
