import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseServiceKey || !supabaseAnonKey) {
  throw new Error('Missing Supabase URL or Keys');
}

// Client for Admin operations (creating users, bypassing RLS)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// Client for standard operations (login, public data)
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;
