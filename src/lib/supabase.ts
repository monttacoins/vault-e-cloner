import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://vxghqoopmoagltjzzkoc.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_eaP8JD7AsoYzl1hwBVvWMA_V2ZcVaaq';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
