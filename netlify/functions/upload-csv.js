import { createClient } from '@supabase/supabase-js'
import formidable from 'formidable'
import fs from 'fs'
import csv from 'csv-parse/lib/sync'

export const config = { api: { bodyParser: false } }

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

export async function handler(event) {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) }

  const form = new formidable.IncomingForm()
  return new Promise((resolve) => {
    form.parse(event, async (err, fields, files) => {
      if (err) return resolve({ statusCode: 400, body: JSON.stringify({ error: 'Invalid form data' }) })
      const file = files.file || files.upload || null
      if (!file) return resolve({ statusCode: 400, body: JSON.stringify({ error: 'No file uploaded' }) })
      try {
        const content = fs.readFileSync(file.filepath, 'utf8')
        const records = csv(content, { columns: true, skip_empty_lines: true })
        // Normalize rows
        const rows = records.map(r => ({
          ref: (r.ref || r.Ref || r.reference || r.Reference || '').toString().trim(),
          name: (r.name || r.Name || r.nom || r.Article || r.ArticleName || '').toString().trim(),
          unit: r.unit || 'unit',
          pu: Number((r.pu || r.PU || r.prix || r.Prix || 0)),
          stock_qty: Number((r.stock_qty || r.Stock || r.stock || 0))
        })).filter(rr => rr.ref && rr.name)
        // Upsert in chunks
        const CHUNK = 300
        for (let i=0;i<rows.length;i+=CHUNK) {
          const chunk = rows.slice(i,i+CHUNK)
          await supabase.from('articles').upsert(chunk, { onConflict: 'ref' })
        }
        resolve({ statusCode: 200, body: JSON.stringify({ inserted: rows.length }) })
      } catch (e) {
        resolve({ statusCode: 500, body: JSON.stringify({ error: String(e) }) })
      }
    })
  })
}