import React, { useEffect, useState } from 'react'

export default function ArticlesList() {
  const [rows, setRows] = useState([])
  useEffect(() => {
    // Fetch a few articles via Supabase client (public anon key) or via a serverless function
    // This is placeholder: configure your API endpoint
    async function fetchData() {
      try {
        const res = await fetch('/.netlify/functions/fetch-articles')
        const data = await res.json()
        if (res.ok) setRows(data.rows || [])
      } catch (err) {
        console.error(err)
      }
    }
    fetchData()
  }, [])

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left">
        <thead><tr><th>Ref</th><th>Nom</th><th>PU</th><th>Stock</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.ref} className="border-t">
              <td className="px-2 py-1">{r.ref}</td>
              <td className="px-2 py-1">{r.name}</td>
              <td className="px-2 py-1">{r.pu}</td>
              <td className="px-2 py-1">{r.stock_qty}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="text-sm text-gray-500 mt-2">Aucun article (déployez les fonctions et importez les données).</p>}
    </div>
  )
}