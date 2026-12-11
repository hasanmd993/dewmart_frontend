"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getApiBaseUrl, type ApiSettings } from "@/lib/api";

type SettingsContextValue = {
  settings: ApiSettings;
  currency: string;
  formatPrice: (amount: number) => string;
};

const defaultSettings: ApiSettings = {
  store_name: "Dew Mart BD",
  store_tagline: "Authentic Beauty & Skincare",
  currency_symbol: "৳",
  currency_code: "BDT",
  contact_email: "support@dewmartbd.com",
  contact_phone: "+880-1700-000000",
  contact_address: "House 12, Road 5, Dhanmondi, Dhaka-1205, Bangladesh",
  announcement_bar: "100% Authentic Beauty & Skincare • Free Delivery Over ৳1,000!",
  free_shipping_threshold: 1000,
  default_shipping_fee: 100,
};

const SettingsContext = createContext<SettingsContextValue>({
  settings: defaultSettings,
  currency: "৳",
  formatPrice: (amount: number) => `৳ ${amount}`,
});

export function SettingsProvider({
  children,
  initialSettings,
}: {
  children: ReactNode;
  initialSettings?: ApiSettings | null;
}) {
  const [settings, setSettings] = useState<ApiSettings>(
    initialSettings ? { ...defaultSettings, ...initialSettings } : defaultSettings
  );

  useEffect(() => {
    if (!initialSettings) {
      // Client-side fetch if not passed initially
      const url = `${getApiBaseUrl()}/settings`;

      fetch(url, { headers: { Accept: "application/json" } })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (json?.data) {
            setSettings((prev) => ({ ...prev, ...json.data }));
          }
        })
        .catch(() => {
          // Keep defaults
        });
    }
  }, [initialSettings]);

  const currency = settings.currency_symbol || "৳";

  const formatPrice = (amount: number) => {
    return `${currency} ${amount}`;
  };

  return (
    <SettingsContext.Provider value={{ settings, currency, formatPrice }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
