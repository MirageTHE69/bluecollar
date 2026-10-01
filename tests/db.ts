import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const MIGRATIONS = join(__dirname, "..", "supabase", "migrations");

/**
 * The parts of a Supabase database our migrations rely on: the auth schema,
 * the three API roles, and Supabase's default grants on the public schema.
 */
const SUPABASE_STUB = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;

  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), phone text, email text);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'sub', '')::uuid
  $$;
  grant usage on schema auth to anon, authenticated, service_role;

  create schema storage;
  create table storage.buckets (
    id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]
  );
  create table storage.objects (
    id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets (id), name text
  );
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as $$
    select (string_to_array(name, '/'))[1 : array_length(string_to_array(name, '/'), 1) - 1]
  $$;
  grant usage on schema storage to anon, authenticated, service_role;
  grant all on storage.objects, storage.buckets to anon, authenticated, service_role;

  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`;

export type Actor = { id: string | null; role: "anon" | "authenticated" | "service_role" };
export const ANON: Actor = { id: null, role: "anon" };
export const SERVICE: Actor = { id: null, role: "service_role" };
export const user = (id: string): Actor => ({ id, role: "authenticated" });

/** A fresh in-process Postgres with every migration applied. */
export async function createDb() {
  const db = new PGlite();
  await db.exec(SUPABASE_STUB);
  for (const file of readdirSync(MIGRATIONS).sort()) {
    try {
      await db.exec(readFileSync(join(MIGRATIONS, file), "utf8"));
    } catch (e) {
      throw new Error(`Migration ${file} failed: ${(e as Error).message}`);
    }
  }

  /** Runs `fn` the way the Supabase API would for this caller. */
  async function as<T>(actor: Actor, fn: (q: typeof query) => Promise<T>): Promise<T> {
    const claims = JSON.stringify({ sub: actor.id ?? "", role: actor.role });
    await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
    await db.exec(`set role ${actor.role}`);
    try {
      return await fn(query);
    } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  }

  async function query<R = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<R[]> {
    return (await db.query<R>(sql, params)).rows;
  }

  /** Creates an auth user as the database owner and returns its id. */
  async function createUser(phone: string): Promise<string> {
    const [row] = await query<{ id: string }>("insert into auth.users (phone) values ($1) returning id", [phone]);
    return row.id;
  }

  return { db, as, query, createUser };
}

export type TestDb = Awaited<ReturnType<typeof createDb>>;
