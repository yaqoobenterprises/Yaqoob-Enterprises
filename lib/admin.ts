import { redirect } from "next/navigation";
import { cache } from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const requireAdmin = cache(async function requireAdmin() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("user_id, role, display_name, is_active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile?.is_active || !["owner", "editor"].includes(profile.role)) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=not-authorised");
  }

  return { supabase, user, profile };
});

export async function requireOwner() {
  const context = await requireAdmin();
  if (context.profile.role !== "owner") throw new Error("Owner access required.");
  return context;
}
