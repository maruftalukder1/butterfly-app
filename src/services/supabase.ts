import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://ejmnokywcltevameifrf.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVqbW5va3l3Y2x0ZXZhbWVpZnJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTY4NDMsImV4cCI6MjExMTg5Mjg0M30.NI-A6mio4XPiuG46cOswm4gYSQu11-nwmlmor8mh-ck";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
