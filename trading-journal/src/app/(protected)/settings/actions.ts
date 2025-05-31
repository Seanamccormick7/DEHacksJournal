"use server";

import { createClient } from "@/app/utils/supabase/server";

export async function getUserProfile() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("Error fetching user for settings:", userError);
    return { error: "User not found. Please log in again.", email: null };
  }

  return { error: null, email: user.email || "No email found." };
}
