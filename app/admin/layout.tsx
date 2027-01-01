import type { Metadata } from "next";
// The admin has its own look. Customers never download these files.
import "./utilities.css";
import "../brand.css";
import "../design-system.css";
import "../admin-shell.css";
import "../global-polish.css";
import "../responsive.css";
import "../skeleton.css";
import "../typography.css";
import "../admin-control-center.css";
import "../admin-safety-analytics.css";
import "./admin-ui.css";
import "../admin-redesign.css";
import "../admin-premium.css";

export const metadata: Metadata = { manifest: "/admin/manifest.webmanifest" };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-root">{children}</div>;
}
