import { useEffect, useState } from "react";
import { Dashboard as D, Slips } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Users, IndianRupee, Clock, Wallet, UtensilsCrossed, FileText } from "lucide-react";
import { formatINR } from "../lib/words";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";

const Stat = ({ icon: Icon, label, value, sub, testid }) => (
  <Card className="hover:-translate-y-0.5 transition-all border-border" data-testid={testid}>
    <CardContent className="p-5">
      <div className="flex items-center justify-between">
        <span className="overline">{label}</span>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="font-display font-black text-3xl mt-3 font-mono-num">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
    </CardContent>
  </Card>
);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    D.stats().then(setStats);
    Slips.list().then((s) => setRecent(s.slice(0, 6)));
  }, []);

  if (!stats) {
    return <div className="text-muted-foreground" data-testid="dashboard-loading">Loading…</div>;
  }

  return (
    <div className="space-y-8" data-testid="dashboard-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="overline">Overview</div>
          <h1 className="font-display font-black text-3xl lg:text-4xl tracking-tight mt-1">
            Payroll Control Room
          </h1>
        </div>
        <Link to="/app/generate">
          <Button data-testid="dashboard-new-slip-btn">
            <FileText className="h-4 w-4 mr-2" /> Generate New Slip
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <Stat
          icon={Users}
          label="Total Employees"
          value={stats.total_employees}
          sub={`${stats.active_employees} active`}
          testid="stat-employees"
        />
        <Stat
          icon={IndianRupee}
          label="Monthly Salary"
          value={`₹${formatINR(stats.monthly_salary_expense)}`}
          sub={`${stats.slips_count} slips`}
          testid="stat-salary"
        />
        <Stat
          icon={Clock}
          label="Total OT"
          value={`₹${formatINR(stats.total_ot_amount)}`}
          testid="stat-ot"
        />
        <Stat
          icon={Wallet}
          label="Total Advance"
          value={`₹${formatINR(stats.total_advance)}`}
          testid="stat-advance"
        />
        <Stat
          icon={UtensilsCrossed}
          label="Food Deductions"
          value={`₹${formatINR(stats.total_food_deduction)}`}
          testid="stat-food"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display">Salary Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {stats.trend?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                    }}
                  />
                  <Bar dataKey="total" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full grid place-items-center text-muted-foreground text-sm">
                No slips generated yet. Trend will appear after a few months of data.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">Quick Totals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Gross Earnings</span>
              <span className="font-mono-num">₹{formatINR(stats.total_gross)}</span>
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">PF Collected</span>
              <span className="font-mono-num">₹{formatINR(stats.total_pf)}</span>
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">ESI Collected</span>
              <span className="font-mono-num">₹{formatINR(stats.total_esi)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Slips Generated</span>
              <span className="font-mono-num">{stats.slips_count}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-display">Recent Slips</CardTitle>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground text-sm">
              No slips yet.{" "}
              <Link to="/app/generate" className="text-primary underline">
                Generate the first one →
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left border-b border-border text-muted-foreground">
                    <th className="py-2 font-medium">Employee</th>
                    <th className="font-medium">Designation</th>
                    <th className="font-medium">Month</th>
                    <th className="font-medium text-right">Gross</th>
                    <th className="font-medium text-right">Deductions</th>
                    <th className="font-medium text-right">Net Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((s) => (
                    <tr key={s.id} className="border-b border-border" data-testid={`recent-slip-${s.id}`}>
                      <td className="py-3">{s.employee_name}</td>
                      <td>{s.designation}</td>
                      <td>{s.month_label}</td>
                      <td className="text-right font-mono-num">₹{formatINR(s.gross_earnings)}</td>
                      <td className="text-right font-mono-num">₹{formatINR(s.total_deductions)}</td>
                      <td className="text-right font-mono-num font-bold text-primary">
                        ₹{formatINR(s.net_salary)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
