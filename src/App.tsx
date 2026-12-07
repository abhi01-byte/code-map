import { useState } from 'react'
import FolderPicker from './components/FolderPicker'

const tabs = ['Risk Map', 'Files', 'Stack Trace'] as const
type Tab = (typeof tabs)[number]

const tabContent: Record<Tab, string> = {
  'Risk Map': 'Risk Map will list files by danger score.',
  Files: 'Files will show the files in your codebase.',
  'Stack Trace': 'Stack Trace will show the selected stack trace.',
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('Risk Map')

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white px-8 py-5">
        <p className="text-sm font-semibold tracking-wide text-slate-500">CODE MAP</p>
        <h1 className="mt-3 text-3xl font-semibold">Your codebase, mapped.</h1>
      </header>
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
        {activeTab === 'Risk Map' ? <FolderPicker /> : <p>{tabContent[activeTab]}</p>}
      </section>
    </main>
  )
}
