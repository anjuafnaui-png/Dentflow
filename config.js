/* DentFlow · Supabase settings.
   Paste your values from Supabase → Project Settings → API.
   The anon (public) key is safe to ship in the browser: Row Level Security in
   supabase/schema.sql decides what each signed-in user can read and write.
   NEVER put the service_role key here.
   Leave both empty to run the app in demo mode (no backend). */
window.DENTFLOW_CONFIG = {
  supabaseUrl: '',      // e.g. 'https://abcdefghijklm.supabase.co'
  supabaseAnonKey: '',  // e.g. 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
};
