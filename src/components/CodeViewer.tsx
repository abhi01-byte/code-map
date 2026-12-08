import { useState } from 'react'
import { branchLines } from '../lib/highlight'

type CodeViewerProps = { path: string; source: string; onClose: () => void }

export default function CodeViewer({ path, source, onClose }: CodeViewerProps) {
  const lines = source.split(/\r?\n/)
  const highlighted = branchLines(source)
  const shownLines = lines.slice(0, 300)
  const [copied, setCopied] = useState(false)

  async function copyPath() {
    try {
      await navigator.clipboard.writeText(path)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section aria-label={`Source viewer for ${path}`} className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 p-5">
        <div className="min-w-0">
          <h3 className="break-all font-mono text-sm font-semibold">{path}</h3>
          <p className="mt-2 text-sm text-slate-600">{lines.length.toLocaleString()} lines · {highlighted.size.toLocaleString()} branch lines</p>
          {lines.length > 300 && <p className="mt-1 text-sm text-amber-800">Showing first 300 of {lines.length.toLocaleString()} lines</p>}
        </div>
        <div className="flex shrink-0 gap-2">
          <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50" onClick={() => void copyPath()} type="button">{copied ? 'Copied' : 'Copy path'}</button>
          <button aria-label="Close source viewer" className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50" onClick={onClose} type="button">Close</button>
        </div>
      </div>
      <p className="border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600">Open in editor: <code className="select-all font-mono text-slate-800">{path}</code></p>
      <div className="max-h-[32rem] overflow-auto bg-slate-950 py-3 font-mono text-xs leading-6 text-slate-100">
        <pre className="min-w-max">{shownLines.map((line, index) => {
          const lineNumber = index + 1
          return <span className={`block pr-6 ${highlighted.has(lineNumber) ? 'bg-amber-400/15' : ''}`} key={lineNumber}><span aria-hidden="true" className="mr-4 inline-block w-12 select-none border-r border-slate-700 pr-3 text-right text-slate-500">{lineNumber}</span>{line || ' '}{'\n'}</span>
        })}</pre>
      </div>
    </section>
  )
}
