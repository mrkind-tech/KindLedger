"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [settings, setSettings] = useState({
    id: 0,
    business_name: "",
    address: "",
    phone: "",
    email: "",
    receipt_footer: "",
    logo_url: "",
    deposit_fee_small: 20,
    deposit_fee_large: 70,
    currency: "₦",
  });

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    const { data, error } = await supabase
      .from("business_settings")
      .select("*")
      .single();

    if (error) {
      alert(error.message);
      return;
    }

    setSettings(data);
    setLoading(false);
  }

  async function saveSettings() {
    setSaving(true);

    const { error } = await supabase
      .from("business_settings")
      .update({
        business_name: settings.business_name,
        address: settings.address,
        phone: settings.phone,
        email: settings.email,
        receipt_footer: settings.receipt_footer,
        logo_url: settings.logo_url,
        deposit_fee_small: Number(settings.deposit_fee_small),
        deposit_fee_large: Number(settings.deposit_fee_large),
        currency: settings.currency,
      })
      .eq("id", settings.id);

    setSaving(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Settings saved successfully.");
  }

  if (loading) {
    return <div className="p-10">Loading...</div>;
  }

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Header />

        <div className="p-8">

          <h1 className="text-3xl font-bold mb-8">
            Business Settings
          </h1>

          <div className="bg-white rounded-xl shadow p-8 max-w-3xl space-y-5">

            <div>
              <label className="font-semibold block mb-2">
                Business Name
              </label>

              <input
                className="border rounded-lg w-full p-3"
                value={settings.business_name}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    business_name: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="font-semibold block mb-2">
                Address
              </label>

              <textarea
                className="border rounded-lg w-full p-3"
                rows={3}
                value={settings.address}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    address: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="font-semibold block mb-2">
                Phone Number
              </label>

              <input
                className="border rounded-lg w-full p-3"
                value={settings.phone}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    phone: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="font-semibold block mb-2">
                Email
              </label>

              <input
                className="border rounded-lg w-full p-3"
                value={settings.email}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    email: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="font-semibold block mb-2">
                Business Logo URL
              </label>

              <input
                className="border rounded-lg w-full p-3"
                value={settings.logo_url}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    logo_url: e.target.value,
                  })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-5">

              <div>
                <label className="font-semibold block mb-2">
                  Deposit Fee (&lt; ₦10,000)
                </label>

                <input
                  type="number"
                  className="border rounded-lg w-full p-3"
                  value={settings.deposit_fee_small}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      deposit_fee_small: Number(e.target.value),
                    })
                  }
                />
              </div>

              <div>
                <label className="font-semibold block mb-2">
                  Deposit Fee (≥ ₦10,000)
                </label>

                <input
                  type="number"
                  className="border rounded-lg w-full p-3"
                  value={settings.deposit_fee_large}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      deposit_fee_large: Number(e.target.value),
                    })
                  }
                />
              </div>

            </div>

            <div>
              <label className="font-semibold block mb-2">
                Receipt Footer
              </label>

              <textarea
                rows={3}
                className="border rounded-lg w-full p-3"
                value={settings.receipt_footer}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    receipt_footer: e.target.value,
                  })
                }
              />
            </div>

            <button
              onClick={saveSettings}
              disabled={saving}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg"
            >
              {saving ? "Saving..." : "Save Settings"}
            </button>

          </div>

        </div>
      </div>
    </div>
  );
}