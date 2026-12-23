import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://wwvbvhvcdpwbwzgxahnq.supabase.co'
const supabaseKey = 'sb_publishable_K19rp5cnLKxuIf1yRRu8gA_fnmjk3cA'

export const supabase = createClient(supabaseUrl, supabaseKey)