import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/server/auth";
import { getSettings } from "@/server/shop";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireAdmin();
  return <><header className="page-head"><h1>Settings</h1></header><SettingsForm settings={await getSettings()} /></>;
}
