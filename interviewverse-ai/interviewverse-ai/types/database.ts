/**
 * Not currently wired into the Supabase clients (lib/supabase/client.ts and
 * server.ts create untyped clients on purpose) — a hand-written stand-in for
 * 20+ tables can't fully satisfy Supabase's generic constraints and was
 * causing build failures (inserts resolving to `never`).
 *
 * Once your Supabase project is running the migrations in /supabase/migrations,
 * generate the REAL types with:
 *
 *   npx supabase gen types typescript --project-id <your-project-id> > types/database.ts
 *
 * Then re-add `<Database>` to createBrowserClient / createServerClient /
 * createSupabaseClient in lib/supabase/client.ts and server.ts to get full
 * autocomplete and compile-time checking on every table.
 */
export type Database = {
  public: {
    Tables: Record<string, { Row: any; Insert: any; Update: any }>;
    Views: Record<string, { Row: any }>;
    Functions: Record<string, unknown>;
    Enums: Record<string, string>;
  };
};
