import React, { useState } from 'react'

export default function UploadCSV() {
  const [file, setFile] = useState(null)
  const [message, setMessage] = useState('')

  const handleFile = (e) => {
    setFile(e.target.files[0])
  }

  const handleUpload = async () => {
    if (!file) return setMessage('Sélectionnez un fichier CSV.')
    setMessage('Envoi en cours...')
    // Upload to Netlify Function endpoint (adjust URL after deployment)
    const form = new FormData()
    form.append('file', file)
    try {
      const res = await fetch('/.netlify/functions/upload-csv', {
        method: 'POST',
        body: form
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur')
      setMessage('Import réussi: ' + (data.inserted || 0) + ' lignes')
    } catch (err) {
      setMessage('Erreur: ' + err.message)
    }
  }

  return (
    <div>
      <input type="file" accept=".csv" onChange={handleFile} />
      <div className="mt-2">
        <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={handleUpload}>Upload & Import</button>
      </div>
      <p className="mt-2 text-sm text-gray-600">{message}</p>
      <p className="mt-2 text-xs text-gray-500">Note: configure l'endpoint Netlify et variables d'environnement avant.</p>
    </div>
  )
}