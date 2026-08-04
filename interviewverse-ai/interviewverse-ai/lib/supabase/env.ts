/**
 * Supabase's client throws immediately if the URL/key are missing or
 * malformed. Next.js executes page code at build time to prerender static
 * pages (e.g. /login), which happens BEFORE your real environment variables
 * are necessarily wired up on a given host. Falling back to harmless
 * placeholders here means the build always succeeds; the app will still be
 * non-functional (auth calls will fail) until you set the real values in
 * your hosting provider's environment variables.
 */
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";

export const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder-service-role-key";

if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  // Runs on both server and client; intentionally not throwing so builds
  // and page loads don't crash — just surfaces loudly in logs/console.
  console.warn(
    "[InterviewVerse] NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set. " +
      "Using placeholder values — auth and database calls will fail until you add real " +
      "values in your hosting provider's environment variables."
  );
}
