import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./env";

/**
 * NOTE: intentionally untyped (no <Database> generic) until you run
 *   npx supabase gen types typescript --project-id <id> > types/database.ts
 * against your live project. See types/database.ts for details. This does
 * NOT affect runtime behavior — Supabase still works exactly the same — it
 * only means TypeScript won't autocomplete/check table shapes until then.
 */
export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
