import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileText,
  History,
  BarChart3,
  Settings,
  Factory,
  Menu,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "./ui/button";
import { Company } from "../lib/api";
import { Toaster } from "./ui/sonner";

const nav = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard, testid: "nav-dashboard" },
  { to: "/app/employees", label: "Employees", icon: Users, testid: "nav-employees" },
  { to: "/app/generate", label: "Generate Slip", icon: FileText, testid: "nav-generate" },
  { to: "/app/slips", label: "Slip History", icon: History, testid: "nav-slips" },
  { to: "/app/reports", label: "Reports", icon: BarChart3, testid: "nav-reports" },
  { to: "/app/settings", label: "Company Data", icon: Settings, testid: "nav-settings" },
];

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const [company, setCompany] = useState({ name: "Srinivasan Fab Tech" });
  const navigate = useNavigate();

  useEffect(() => {
    Company.get().then(setCompany).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        data-testid="app-sidebar"
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-card border-r border-border flex flex-col transition-transform ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="px-5 py-5 border-b border-border flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3 group"
            data-testid="sidebar-logo"
          >
            <div className="w-10 h-10 rounded-md bg-primary text-primary-foreground grid place-items-center">
              <Factory className="h-5 w-5" />
            </div>
            <div className="text-left">
              <div className="font-display font-black text-sm leading-tight">{company.name}</div>
              <div className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">Payroll Suite</div>
            </div>
          </button>
          <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close sidebar">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="overline px-4 mb-2">Navigation</div>
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              data-testid={n.testid}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? "nav-item-active" : ""}`}
            >
              <n.icon className="h-4 w-4" />
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-border text-xs text-muted-foreground">
          <div className="overline mb-1">GSTIN</div>
          <div className="font-mono-num">{company.gstin}</div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur border-b border-border h-14 px-4 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setOpen(true)}
              data-testid="open-sidebar"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <span className="overline hidden sm:inline">Industrial Payroll Console</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/app/generate")}
              data-testid="header-generate-btn"
            >
              <FileText className="h-4 w-4 mr-2" /> New Slip
            </Button>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden">
          <Outlet context={{ company, setCompany }} />
        </main>
      </div>

      <Toaster richColors position="top-right" />
    </div>
  );
}
