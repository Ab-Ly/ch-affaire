import { createClient } from '@supabase/supabase-js'
const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

export async function handler() {
  try {
    const { data, error } = await supabase.from('articles').select('ref,name,pu,stock_qty').limit(500)
    if (error) return { statusCode: 500, body: JSON.stringify({ error: error.message || error }) }
    return { statusCode: 200, body: JSON.stringify({ rows: data }) }
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: String(err) }) }
  }
}