// Public pages can use reference content when configuration is absent. Never
// silently connect a development build or test to the hosted database.
const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const configuredKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const configured = Boolean(configuredUrl && configuredKey);

export const SUPABASE_URL = configured ? configuredUrl! : "http://127.0.0.1:9";
export const SUPABASE_PUBLISHABLE_KEY = configured ? configuredKey! : "unconfigured-local-only";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://yaqoob-enterprises.vercel.app"
).replace(/\/+$/, "");
