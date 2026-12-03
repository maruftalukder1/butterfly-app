import { supabase } from "./supabase";
import { ProgressStats, UserPreferences } from "../types/app";

export interface CloudAppState {
  preferences: UserPreferences;
  stats: ProgressStats;
  credits: number;
  onboardingDone: boolean;
}

export interface CloudProfileRow {
  user_id: string;
  name: string | null;
  avatar_url: string | null;
  stats: Partial<CloudAppState> | null;
  updated_at: string | null;
}

export async function loadCloudProfile(
  userId: string
): Promise<CloudProfileRow | null> {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("user_id, name, avatar_url, stats, updated_at")
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return data as CloudProfileRow;
  } catch {
    return null;
  }
}

export async function saveCloudProfile(
  userId: string,
  name: string,
  avatarUrl: string,
  stats: CloudAppState
): Promise<void> {
  try {
    await supabase.from("profiles").upsert(
      {
        user_id: userId,
        name,
        avatar_url: avatarUrl,
        stats,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
  } catch {
    // Fail silently offline or on transient errors
  }
}
