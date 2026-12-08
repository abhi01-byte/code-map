import { useState } from 'react'
import FolderPicker from './components/FolderPicker'

const tabs = ['Risk Map', 'Files', 'Stack Trace'] as const
type Tab = (typeof tabs)[number]

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('Risk Map')
  const [files, setFiles] = useState<{ path: string; content: string }[] | null>(null)
  const [loading, setLoading] = useState(false)
  const sharedProps = { files, setFiles, loading, setLoading }
  const folderName = files?.[0]?.path.split(/[\\/]/)[0]

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white px-8 py-5">
        <p className="text-sm font-semibold tracking-wide text-slate-500">CODE MAP</p>
        <h1 className="mt-3 text-3xl font-semibold">Your codebase, mapped.</h1>
      </header>
      {files && <div className="border-b border-slate-200 bg-white px-8 py-3 text-sm text-slate-600">Analysing <strong className="text-slate-900">{folderName}</strong> · {files.length.toLocaleString()} files loaded</div>}
      {!files && <section className="bg-slate-50 px-8 py-6"><FolderPicker {...sharedProps} /></section>}
      <nav aria-label="Main sections" className="flex gap-8 border-b border-slate-200 bg-white px-8">
        {tabs.map((tab) => (
          <button
            aria-selected={activeTab === tab}
            className={`border-b-2 py-4 text-sm font-medium ${activeTab === tab ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500'}`}
            key={tab}
            onClick={() => setActiveTab(tab)}
            type="button"
          >
            {tab}
          </button>
        ))}
      </nav>
      <section aria-label="Tab content" className="bg-slate-50 px-8 py-10">
        {files && (activeTab === 'Risk Map' ? <FolderPicker {...sharedProps} /> : activeTab === 'Stack Trace' ? <FolderPicker {...sharedProps} mode="trace" /> : <FolderPicker {...sharedProps} mode="files" />)}
      </section>
    </main>
  )
}
