import { createClient } from 'npm:@supabase/supabase-js@2.121.0';
import { deletionHandler } from './handler.mjs';

// Prefer the project's current key pair. Older projects may only have legacy keys.
function projectKey(keys: string, legacy: string) {
  return JSON.parse(Deno.env.get(keys) || '{}')?.default || Deno.env.get(legacy);
}

Deno.serve(deletionHandler(createClient, Deno.env.get('SUPABASE_URL'),
  projectKey('SUPABASE_PUBLISHABLE_KEYS','SUPABASE_ANON_KEY'),
  projectKey('SUPABASE_SECRET_KEYS','SUPABASE_SERVICE_ROLE_KEY')));
