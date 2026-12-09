import { useState } from 'react'
import { branchLines } from '../lib/highlight'
import { blastSummary, transitiveDependents, type BlastEdge } from '../lib/blast'

type CodeViewerProps = { path: string; source: string; onClose: () => void; edges: BlastEdge[]; totalFiles: number; onSelectFile: (path: string) => void; focusLine?: number | null }

export default function CodeViewer({ path, source, onClose, edges, totalFiles, onSelectFile, focusLine }: CodeViewerProps) {
  const lines = source.split(/\r?\n/)
  const highlighted = branchLines(source)
  const shownLines = lines.slice(0, 300)
  const [copied, setCopied] = useState(false)
  const affected = transitiveDependents(path, edges)
  const blast = blastSummary(path, edges, totalFiles)
  const impactTone = blast.percentOfProject > 50
    ? { bar: 'bg-red-500', box: 'border-red-200 bg-red-50', text: 'text-red-900' }
    : blast.percentOfProject >= 20
      ? { bar: 'bg-amber-500', box: 'border-amber-200 bg-amber-50', text: 'text-amber-900' }
      : { bar: 'bg-green-500', box: 'border-green-200 bg-green-50', text: 'text-green-900' }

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
      <div className={`border-b p-5 ${affected.length === 0 ? 'border-green-200 bg-green-50 text-green-900' : `${impactTone.box} ${impactTone.text}`}`}>
        {affected.length === 0 ? <><p className="font-medium">No resolved importers found.</p><p className="mt-2 text-sm">This does not prove the file is safe - aliases, runtime loading and missed imports are not counted.</p></> : <>
          <div className="flex items-center justify-between gap-4">
            <p className="font-medium">Changing this file affects {blast.total} other {blast.total === 1 ? 'file' : 'files'} ({blast.percentOfProject}% of this project)</p>
            <span aria-hidden="true" className={`h-2 w-24 shrink-0 overflow-hidden rounded-full bg-white/80`}><span className={`block h-full ${impactTone.bar}`} style={{ width: `${Math.min(100, blast.percentOfProject)}%` }} /></span>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><h4 className="text-sm font-semibold">Direct (depth 1)</h4><ul className="mt-2 space-y-1">{affected.filter((item) => item.depth === 1).map(({ path: affectedPath }) => <li key={affectedPath}><button className="break-all text-left font-mono text-xs underline decoration-current/40 underline-offset-2 hover:decoration-current" onClick={() => onSelectFile(affectedPath)} type="button">{affectedPath}</button></li>)}</ul></div>
            <div><h4 className="text-sm font-semibold">Indirect (depth 2+)</h4><ul className="mt-2 space-y-1">{affected.filter((item) => item.depth >= 2).map(({ path: affectedPath, depth }) => <li key={affectedPath}><button className="break-all text-left font-mono text-xs underline decoration-current/40 underline-offset-2 hover:decoration-current" onClick={() => onSelectFile(affectedPath)} type="button">{affectedPath}</button><span className="ml-2 text-xs opacity-75">depth {depth}</span></li>)}</ul></div>
          </div>
        </>}
      </div>
      <p className="border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600">Open in editor: <code className="select-all font-mono text-slate-800">{path}</code></p>
      <div className="max-h-[32rem] overflow-auto bg-slate-950 py-3 font-mono text-xs leading-6 text-slate-100" ref={(element) => { if (element && focusLine) element.scrollTop = Math.max(0, (focusLine - 1) * 24) }}>
        <pre className="min-w-max">{shownLines.map((line, index) => {
          const lineNumber = index + 1
          return <span className={`block pr-6 ${focusLine === lineNumber ? 'bg-blue-500/30' : highlighted.has(lineNumber) ? 'bg-amber-400/15' : ''}`} key={lineNumber}><span aria-hidden="true" className="mr-4 inline-block w-12 select-none border-r border-slate-700 pr-3 text-right text-slate-500">{lineNumber}</span>{line || ' '}{'\n'}</span>
        })}</pre>
      </div>
    </section>
  )
}
