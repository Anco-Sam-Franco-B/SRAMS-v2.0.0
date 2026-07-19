import { useState, useEffect } from "react";
import { useSchoolProfile, useUpdateSchoolProfile } from "../../hooks/useSettings";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { Save, Building, Mail, Shield, Globe } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("school");
  const { data: profileData, isLoading } = useSchoolProfile();
  const updateProfile = useUpdateSchoolProfile();

  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
    logo_url: "",
    motto: "",
  });

  useEffect(() => {
    if (profileData?.data) {
      const p = profileData.data;
      setForm({
        name: p.name || "",
        address: p.address || "",
        phone: p.phone || "",
        email: p.email || "",
        logo_url: p.logo_url || "",
        motto: p.motto || "",
      });
    }
  }, [profileData]);

  const tabs = [
    { id: "school", label: "School Profile", icon: Building },
    { id: "email", label: "Email Settings", icon: Mail },
    { id: "security", label: "Security", icon: Shield },
    { id: "system", label: "System", icon: Globe },
  ];

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync(form);
      toast.success("Settings saved successfully");
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to save settings");
    }
  };

  if (isLoading) return <LoadingSpinner className="py-20" />;

  return (
    <div>
      <PageHeader title="Settings" description="Configure your school and system settings" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          {activeTab === "school" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">School Profile</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">School Name</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                  <textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Logo URL</label>
                  <input value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} placeholder="https://example.com/logo.png" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Motto</label>
                  <input value={form.motto} onChange={(e) => setForm({ ...form, motto: e.target.value })} placeholder="Excellence in Education" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
              </div>
            </div>
          )}

          {activeTab === "email" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">Email Settings</h3>
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-700">
                Email settings are configured via environment variables on the server.
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">SMTP Host</label>
                  <input defaultValue="smtp.gmail.com" disabled className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">SMTP Port</label>
                  <input defaultValue="587" disabled className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500" />
                </div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">Security Settings</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border border-slate-200 p-4">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Two-Factor Authentication</p>
                    <p className="text-xs text-slate-500">Require 2FA for all admin accounts</p>
                  </div>
                  <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-slate-200 transition-colors">
                    <span className="inline-block h-4 w-4 translate-x-1 rounded-full bg-white transition-transform" />
                  </button>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-slate-200 p-4">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Session Timeout</p>
                    <p className="text-xs text-slate-500">Auto logout after inactivity</p>
                  </div>
                  <select className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
                    <option>30 minutes</option>
                    <option>1 hour</option>
                    <option>4 hours</option>
                    <option>Never</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === "system" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">System Information</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">Application</p>
                  <p className="mt-1 font-medium text-slate-900">SRAMS v2.0.0</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">Environment</p>
                  <p className="mt-1 font-medium text-slate-900">Development</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">Database</p>
                  <p className="mt-1 font-medium text-slate-900">PostgreSQL</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">API Version</p>
                  <p className="mt-1 font-medium text-slate-900">v1</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "school" && (
            <div className="mt-6 flex justify-end">
              <button
                onClick={handleSave}
                disabled={updateProfile.isPending}
                className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                <Save size={16} />
                {updateProfile.isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}