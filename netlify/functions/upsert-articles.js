import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

function validateRow(r) {
  if (!r || typeof r !== 'object') return false
  if (!r.ref || typeof r.ref !== 'string') return false
  if (!r.name || typeof r.name !== 'string') return false
  if (r.pu == null || isNaN(Number(r.pu))) return false
  if (r.stock_qty == null || isNaN(Number(r.stock_qty))) return false
  return true
}

export async function handler(event) {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) }

  let payload
  try { payload = JSON.parse(event.body || '{}') } catch (err) { return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) } }

  const rows = Array.isArray(payload.rows) ? payload.rows : []
  const goodRows = []
  for (const r of rows) {
    if (!validateRow(r)) continue
    goodRows.push({
      ref: String(r.ref).trim(),
      name: String(r.name).trim(),
      unit: r.unit ? String(r.unit).trim() : 'unit',
      pu: Number(Number(r.pu).toFixed(2)),
      stock_qty: Math.max(0, Math.round(Number(r.stock_qty)))
    })
  }
  if (goodRows.length === 0) return { statusCode: 400, body: JSON.stringify({ error: 'No valid rows' }) }

  try {
    const { data, error } = await supabase.from('articles').upsert(goodRows, { onConflict: 'ref' }).select()
    if (error) return { statusCode: 500, body: JSON.stringify({ error: error.message || error }) }
    return { statusCode: 200, body: JSON.stringify({ inserted: data?.length ?? 0, rows: data }) }
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: String(err) }) }
  }
}