// Creates an admin login (email + password). Admins cannot sign themselves up;
// this is the only way to make one.
// Run with: npm run admin:create -- you@example.com "a-strong-password"
import { createClient } from "@supabase/supabase-js";
import { nodeClientOptions } from "../lib/supabase/node-options";

async function main() {
  const [email, password] = process.argv.slice(2);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!email || !password) {
    throw new Error('Usage: npm run admin:create -- you@example.com "a-strong-password"');
  }
  if (password.length < 8) {
    throw new Error("Use a password of at least 8 characters.");
  }
  if (!url || !serviceKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local");
  }

  const supabase = createClient(url, serviceKey, {
    ...nodeClientOptions,
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw new Error(`Could not create the user: ${error?.message}`);

  const { error: profileError } = await supabase.from("profiles").insert({ id: data.user.id, role: "admin" });
  if (profileError) {
    // Do not leave a login behind that has no admin profile.
    await supabase.auth.admin.deleteUser(data.user.id);
    throw new Error(`Could not create the admin profile: ${profileError.message}`);
  }

  console.log(`Admin created: ${email}`);
}

main().catch((e: Error) => {
  console.error(e.message);
  process.exit(1);
});
