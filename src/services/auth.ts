// ============================================================================
// Butterfly Auth Service (UI / Demo Stub)
// ----------------------------------------------------------------------------
// TODO(Supabase): Wire real authentication here when ready:
//   import { createClient } from '@supabase/supabase-js';
//   const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
//   - Replace signUpDemo -> supabase.auth.signUp({ email, password, options: { data: { name } } })
//   - Replace loginDemo -> supabase.auth.signInWithPassword({ email, password })
//   - Replace signOutDemo -> supabase.auth.signOut()
// ============================================================================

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

export async function signUpDemo(creds: AuthCredentials): Promise<AuthUser> {
  // TODO(Supabase): Replace with supabase.auth.signUp(...)
  const displayName = creds.name?.trim() || creds.email.split("@")[0] || "Learner";
  return {
    id: `demo-user-${Date.now()}`,
    name: displayName,
    email: creds.email.trim(),
    isGuest: false,
  };
}

export async function loginDemo(creds: AuthCredentials): Promise<AuthUser> {
  // TODO(Supabase): Replace with supabase.auth.signInWithPassword(...)
  const displayName = creds.email.split("@")[0] || "Kane Williamson";
  return {
    id: `demo-user-${Date.now()}`,
    name: displayName,
    email: creds.email.trim(),
    isGuest: false,
  };
}

export function continueAsGuestDemo(): AuthUser {
  return {
    id: "guest-local",
    name: "Kane Williamson",
    email: "",
    isGuest: true,
  };
}

export async function signOutDemo(): Promise<void> {
  // TODO(Supabase): Replace with supabase.auth.signOut()
  return Promise.resolve();
}
