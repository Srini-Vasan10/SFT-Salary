import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Company } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Save } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const { setCompany } = useOutletContext();
  const [form, setForm] = useState(null);

  useEffect(() => {
    Company.get().then(setForm);
  }, []);

  if (!form) return <div className="text-muted-foreground">Loading…</div>;

  const set = (k, v) => setForm({ ...form, [k]: v });

  const save = async () => {
    const updated = await Company.update(form);
    setCompany(updated);
    toast.success("Company data updated");
  };

  return (
    <div className="space-y-6 max-w-4xl" data-testid="settings-page">
      <div>
        <div className="overline">Configuration</div>
        <h1 className="font-display font-black text-3xl lg:text-4xl tracking-tight mt-1">Company Data</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Edit any field below. Changes reflect immediately on every salary slip, PDF export, and report header.
        </p>
      </div>

      <Card>
        <CardHeader><CardTitle className="font-display">Identity</CardTitle></CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4">
          <Field label="Company Name" value={form.name} onChange={(v) => set("name", v)} testid="company-name" />
          <Field label="Tagline" value={form.tagline} onChange={(v) => set("tagline", v)} />
          <Field label="GSTIN" value={form.gstin} onChange={(v) => set("gstin", v)} testid="company-gstin" />
          <Field label="Phone" value={form.phone} onChange={(v) => set("phone", v)} testid="company-phone" />
          <Field label="Email" value={form.email} onChange={(v) => set("email", v)} />
          <Field label="Website" value={form.website} onChange={(v) => set("website", v)} />
          <div className="md:col-span-2">
            <Label>Address</Label>
            <Textarea value={form.address} onChange={(e) => set("address", e.target.value)} rows={3} data-testid="company-address" />
          </div>
          <div className="md:col-span-2">
            <Label>Logo URL</Label>
            <Input value={form.logo_url} onChange={(e) => set("logo_url", e.target.value)} placeholder="https://…" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="font-display">Bank & Signatory</CardTitle></CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4">
          <Field label="Bank Name" value={form.bank_name} onChange={(v) => set("bank_name", v)} />
          <Field label="Bank Account" value={form.bank_account} onChange={(v) => set("bank_account", v)} />
          <Field label="IFSC" value={form.bank_ifsc} onChange={(v) => set("bank_ifsc", v)} />
          <Field label="Authorised Signatory" value={form.authorised_signatory} onChange={(v) => set("authorised_signatory", v)} />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={save} data-testid="save-company-btn">
          <Save className="h-4 w-4 mr-2" /> Save Changes
        </Button>
      </div>
    </div>
  );
}

const Field = ({ label, value, onChange, testid }) => (
  <div>
    <Label>{label}</Label>
    <Input value={value || ""} onChange={(e) => onChange(e.target.value)} data-testid={testid} />
  </div>
);
