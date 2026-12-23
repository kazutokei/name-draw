import { createClient } from '@supabase/supabase-js';

// Use environment variables for security
const SUPABASE_URL = import.meta.env.REACT_APP_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.REACT_APP_SUPABASE_KEY;


export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
