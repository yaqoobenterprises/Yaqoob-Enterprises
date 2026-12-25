import type { BusinessSettings } from "@/lib/types";
import { PriceDesk } from "./press/price-desk";

export function RatesPreview({ settings }: { settings: BusinessSettings }) {
  const number = (settings.whatsapp_e164 || settings.phone_e164 || "+923492568864").replace(/[^0-9]/g, "");
  return <PriceDesk whatsappNumber={number} businessName={settings.business_name} />;
}
