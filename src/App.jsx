import React from 'react'
import UploadCSV from './components/UploadCSV'
import ArticlesList from './components/ArticlesList'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <header className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-semibold mb-4">Suivi CA & Stock — Prototype</h1>
      </header>
      <main className="max-w-4xl mx-auto space-y-6">
        <section className="bg-white p-4 rounded shadow">
          <h2 className="font-medium mb-2">Importer articles (CSV)</h2>
          <UploadCSV />
        </section>

        <section className="bg-white p-4 rounded shadow">
          <h2 className="font-medium mb-2">Articles (aperçu)</h2>
          <ArticlesList />
        </section>
      </main>
    </div>
  )
}