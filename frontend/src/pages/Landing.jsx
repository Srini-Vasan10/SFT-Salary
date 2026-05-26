import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { ThemeToggle } from "../components/ThemeToggle";
import {
  ArrowRight,
  Factory,
  Calculator,
  FileText,
  ShieldCheck,
  Cog,
  Users,
  BarChart3,
  Phone,
  Mail,
  MapPin,
  Globe,
} from "lucide-react";
import { motion } from "framer-motion";

const features = [
  { icon: Users, title: "Employee Master", text: "Manage workers, welders, fitters, operators, and staff with daily wages, OT rates, and food deductions." },
  { icon: Calculator, title: "Auto Salary Engine", text: "Daily-wage based formula with OT, bonus, advance, PF/ESI, and food cuts — all computed instantly." },
  { icon: FileText, title: "Professional PDF Slips", text: "Print-ready A4 salary slips with company header, earnings, deductions, and net-in-words." },
  { icon: BarChart3, title: "Reports & Excel Export", text: "Monthly salary, OT, advance, and attendance reports with one-click Excel & PDF export." },
  { icon: ShieldCheck, title: "Industrial-Grade Data", text: "GST-ready company profile, editable bank details, signatories, and audit trail of every slip." },
  { icon: Cog, title: "Built for the Factory Floor", text: "Mobile-first console for supervisors. Generate slips from the workshop, not just the office." },
];

const stats = [
  { k: "11+", v: "Departments Supported" },
  { k: "100%", v: "Auto-Calculated" },
  { k: "GST", v: "33BKMPC3627E1ZJ" },
  { k: "A4", v: "Print-Ready Slips" },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* NAV */}
      <header className="sticky top-0 z-40 backdrop-blur bg-background/70 border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3" data-testid="landing-logo">
            <div className="w-9 h-9 rounded-md bg-primary text-primary-foreground grid place-items-center">
              <Factory className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display font-black text-sm">Srinivasan Fab Tech</div>
              <div className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">Payroll Suite</div>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how" className="hover:text-foreground">How It Works</a>
            <a href="#contact" className="hover:text-foreground">Contact</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/app/dashboard">
              <Button data-testid="landing-cta-open">
                Open Console <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          className="absolute inset-0 opacity-30 dark:opacity-50"
          style={{
            backgroundImage:
              "url('https://static.prod-images.emergentagent.com/jobs/43f81d00-4ef1-45a0-ade2-b3e15d4f746e/images/b2308e69e3ac3716546784d79a4a76728b4eacd115d748fe9e16f901740cebd9.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/40" />
        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-32 grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            className="lg:col-span-7"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="overline mb-5">Hosur · Tamil Nadu · Est. Fabrication</div>
            <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl tracking-tighter leading-[0.95]">
              Payroll that runs <br />
              <span className="text-primary">at the speed of the workshop.</span>
            </h1>
            <p className="mt-6 text-base lg:text-lg text-muted-foreground max-w-xl leading-relaxed">
              A purpose-built salary slip system for fabrication and manufacturing teams. From daily wages
              and overtime to advances and food deductions — every rupee, accounted for.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/app/dashboard">
                <Button size="lg" data-testid="hero-cta-primary">
                  Launch Console <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Link to="/app/generate">
                <Button size="lg" variant="outline" data-testid="hero-cta-secondary">
                  Generate a Slip
                </Button>
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl">
              {stats.map((s) => (
                <div key={s.v}>
                  <div className="font-display text-2xl font-black">{s.k}</div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{s.v}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <div className="rounded-xl border border-border bg-card p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="overline">Sample Slip</div>
                <div className="text-xs text-muted-foreground">Jan 2026</div>
              </div>
              <div className="border-t border-border pt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Srinivasan V — Manager</span>
                  <span className="font-mono-num">EMP001</span>
                </div>
                <div className="flex justify-between">
                  <span>Basic (30 × ₹1000)</span>
                  <span className="font-mono-num">₹30,000</span>
                </div>
                <div className="flex justify-between">
                  <span>OT (12 × ₹166)</span>
                  <span className="font-mono-num">₹1,992</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>− Advance</span>
                  <span className="font-mono-num">₹2,000</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>− Food</span>
                  <span className="font-mono-num">₹1,200</span>
                </div>
                <div className="border-t border-border pt-3 mt-2 flex justify-between items-end">
                  <span className="overline">Net Salary</span>
                  <span className="font-display font-black text-2xl text-primary">₹28,792</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-20 border-b border-border bg-grid">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <div className="overline mb-4">Capabilities</div>
              <h2 className="font-display font-bold text-3xl lg:text-4xl tracking-tight leading-tight">
                Engineered for the rhythm of a real factory.
              </h2>
            </div>
            <div className="lg:col-span-8 grid sm:grid-cols-2 gap-5">
              {features.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="border border-border bg-card rounded-lg p-5 hover:border-primary/50 hover:-translate-y-1 transition-all"
                  data-testid={`feature-${i}`}
                >
                  <f.icon className="h-5 w-5 text-primary mb-3" />
                  <h3 className="font-display font-bold text-lg">{f.title}</h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{f.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW */}
      <section id="how" className="py-20 border-b border-border">
        <div className="max-w-7xl mx-auto px-6">
          <div className="overline mb-3">Workflow</div>
          <h2 className="font-display font-bold text-3xl lg:text-4xl tracking-tight mb-12">
            Four steps from clock-out to disbursement.
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { n: "01", t: "Add Employee", d: "Capture name, ID, designation, per-day, OT rate, food rate." },
              { n: "02", t: "Enter Attendance", d: "Working days, overtime hours, advance, bonus, allowances." },
              { n: "03", t: "Auto-Calc Slip", d: "Earnings, deductions, net in words — all in real time." },
              { n: "04", t: "Print / Share", d: "Download PDF, print, or share via WhatsApp / Email." },
            ].map((s) => (
              <div key={s.n} className="border border-border rounded-lg p-6 bg-card">
                <div className="font-mono-num text-primary text-sm tracking-widest">{s.n}</div>
                <div className="font-display font-bold text-lg mt-3">{s.t}</div>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="py-20 border-b border-border">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <div className="overline mb-3">Visit / Reach Us</div>
            <h2 className="font-display font-bold text-3xl lg:text-4xl tracking-tight leading-tight">
              Built in Hosur. <br /> Trusted across the belt.
            </h2>
            <p className="mt-5 text-muted-foreground max-w-md">
              For a walk-through of the payroll suite or a fabrication quote, reach out via any of the channels.
            </p>
          </div>
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <MapPin className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <div className="font-semibold">Address</div>
                <p className="text-sm text-muted-foreground">
                  No:84/1B, Anekal to Hosur Road, Komaranapalli Village, Denkanikottai Taluk,
                  Krishnagiri District – 635114, Tamil Nadu
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <div className="font-semibold">Phone</div>
                <p className="text-sm text-muted-foreground">+91 9035792657</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Mail className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <div className="font-semibold">Email</div>
                <p className="text-sm text-muted-foreground">srinivasanfabtech@gmail.com</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Globe className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <div className="font-semibold">Website</div>
                <p className="text-sm text-muted-foreground">www.srinivasanfabtech.com</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Srinivasan Fab Tech · GSTIN 33BKMPC3627E1ZJ
      </footer>
    </div>
  );
}
