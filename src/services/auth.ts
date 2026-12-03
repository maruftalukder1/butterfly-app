import { supabase } from "./supabase";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  isGuest: boolean;
}

export interface AuthCredentials {
  name?: string;
  email: string;
  password: string;
}

function formatSignUpError(message: string): string {
  const lower = message.toLowerCase();
  if (
    lower.includes("already registered") ||
    lower.includes("already exists") ||
    lower.includes("duplicate")
  ) {
    return "This email is already registered — try logging in";
  }
  if (lower.includes("password") && (lower.includes("6") || lower.includes("short") || lower.includes("weak"))) {
    return "Password must be at least 6 characters long.";
  }
  if (lower.includes("invalid email") || lower.includes("unable to validate email")) {
    return "Please enter a valid email address.";
  }
  return message || "Could not create your account. Please try again.";
}

function formatLoginError(message: string): string {
  const lower = message.toLowerCase();
  if (
    lower.includes("invalid login credentials") ||
    lower.includes("invalid_credentials") ||
    lower.includes("wrong")
  ) {
    return "Incorrect email or password — please try again";
  }
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email address before logging in.";
  }
  return message || "Could not log in. Please try again.";
}

export function extractNameFromSupabaseUser(user: {
  email?: string;
  user_metadata?: Record<string, unknown>;
}): string {
  const metaName =
    typeof user.user_metadata?.name === "string"
      ? user.user_metadata.name.trim()
      : "";
  if (metaName) return metaName;
  const emailPrefix = user.email?.split("@")[0]?.trim();
  return emailPrefix || "Kane Williamson";
}

export async function signUpWithEmail(creds: AuthCredentials): Promise<AuthUser> {
  const cleanEmail = creds.email.trim();
  const cleanName =
    creds.name?.trim() || cleanEmail.split("@")[0] || "Learner";

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password: creds.password,
    options: {
      data: {
        name: cleanName,
      },
    },
  });

  if (error) {
    throw new Error(formatSignUpError(error.message));
  }

  if (!data.user) {
    throw new Error("Could not create your account. Please try again.");
  }

  // Supabase can return a user with empty identities if duplicate email checks trigger
  if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error("This email is already registered — try logging in");
  }

  return {
    id: data.user.id,
    name: extractNameFromSupabaseUser(data.user) || cleanName,
    email: data.user.email || cleanEmail,
    isGuest: false,
  };
}

export async function loginWithEmail(creds: AuthCredentials): Promise<AuthUser> {
  const cleanEmail = creds.email.trim();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password: creds.password,
  });

  if (error) {
    throw new Error(formatLoginError(error.message));
  }

  if (!data.user) {
    throw new Error("Incorrect email or password — please try again");
  }

  return {
    id: data.user.id,
    name: extractNameFromSupabaseUser(data.user),
    email: data.user.email || cleanEmail,
    isGuest: false,
  };
}

export async function signOutUser(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(error.message || "Could not log out.");
  }
}

export function continueAsGuestDemo(): AuthUser {
  return {
    id: "guest-local",
    name: "Kane Williamson",
    email: "",
    isGuest: true,
  };
}
