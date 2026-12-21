// Browser-safe Supabase configuration.
// Use the Project URL and Publishable key only. Never put a Secret key here.
const SUPABASE_URL = "https://ndwzyhymxqmlfmpmzlrq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable__CElnHoVO5REbT8vIK2EtA_-UBIt_w5";
if (!window.supabase?.createClient) {
  console.error("Supabase library did not load.");
} else if (SUPABASE_PUBLISHABLE_KEY.includes("PASTE_YOUR")) {
  console.error("Add your Supabase Publishable key in supabase-config.js.");
} else {
  window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
}
