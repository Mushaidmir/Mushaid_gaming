// Browser-safe configuration. Paste your existing Supabase Publishable key below.
// Never put a Supabase Secret/service_role key in a public website.
const SUPABASE_URL = "https://ndwzyhymxqmlfmpmzlrq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable__CElnHoVO5REbT8vIK2EtA_-UBIt_w5";
if (!window.supabase?.createClient) {
  console.error("Supabase library did not load. Check your internet connection.");
} else if (SUPABASE_PUBLISHABLE_KEY.includes("PASTE_YOUR")) {
  console.error("Add your Supabase Publishable key in supabase-config.js.");
} else {
  window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
}
