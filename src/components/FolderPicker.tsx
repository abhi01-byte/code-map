import { useRef, useState } from 'react'
import { isSupportedFile, shouldSkipPath } from '../lib/files'
import { buildDependencyMap } from '../lib/deps'
import { analyseFiles } from '../lib/risk'
import { matchFrames, parseTrace, traceSummary } from '../lib/trace'
import CodeViewer from './CodeViewer'

type SelectedFile = { path: string; content: string }

type FolderPickerProps = { mode?: 'folder' | 'trace' | 'files'; files: SelectedFile[] | null; setFiles: (files: SelectedFile[] | null) => void; loading: boolean; setLoading: (loading: boolean) => void }
export default function FolderPicker({ mode = 'folder', files: loadedFiles, setFiles, loading, setLoading }: FolderPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [selectedPath, setSelectedPath] = useState<string | null>(null)
  const [activeLine, setActiveLine] = useState<number | null>(null)
  const [summary, setSummary] = useState<{ supported: number; skipped: number; unsupported: number } | null>(null)
  const [traceText, setTraceText] = useState('')
  const [traceFrames, setTraceFrames] = useState<import('../lib/trace').MatchedTraceFrame[] | null>(null)
  const files = loadedFiles ?? []
  const dependencyMap = buildDependencyMap(files)
  const riskRows = analyseFiles(files, dependencyMap.edges, dependencyMap.importedByCount)

  if (mode === 'files') return <div className="mx-auto max-w-6xl rounded-xl border border-slate-200 bg-white p-5"><h2 className="text-xl font-semibold">Files</h2><ul className="mt-4 space-y-2">{files.map((file) => <li className="font-mono text-sm" key={file.path}>{file.path}</li>)}</ul></div>

  if (mode === 'trace') return <div className="mx-auto max-w-6xl">
    {files.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">Choose a folder first.</div> : <>
      <h2 className="text-xl font-semibold">Match a stack trace to your code</h2>
      <textarea aria-label="Stack trace" className="mt-4 min-h-64 w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-sm" placeholder="Paste a stack trace here…" value={traceText} onChange={(event) => setTraceText(event.target.value)} />
      <div className="mt-3 flex gap-3"><button className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white" onClick={() => setTraceFrames(matchFrames(parseTrace(traceText), files.map((file) => file.path)))} type="button">Match frames</button><button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm" onClick={() => { setTraceText('Error: failed to load pricing\n    at calculateTotal (/Users/example/project/src/lib/deps.ts:58:12)\n    at Object.<anonymous> (/Users/example/project/src/lib/deps.ts:41:9)\ncalculateTotal@/Users/example/project/src/lib/deps.ts:22:3\n/Users/example/project/src/lib/deps.ts:10:1\n    at render (/Users/example/project/src/App.tsx:8:2)'); setTraceFrames(null) }} type="button">Paste example</button></div>
      {traceFrames && <><p className="mt-6 font-semibold">{traceSummary(traceFrames).matched} of {traceSummary(traceFrames).total} frames matched</p><ul className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">{traceFrames.map((frame, index) => <li className="p-4" key={`${frame.raw}-${index}`}><code className="block break-all font-mono text-xs text-slate-600">{frame.raw}</code>{frame.fn && <p className="mt-2 text-sm">{frame.fn}</p>}{frame.matchedPath ? <button className="mt-2 text-left text-sm text-blue-700 underline" onClick={() => { setSelectedPath(frame.matchedPath); setActiveLine(frame.line) }} type="button">→ {frame.matchedPath} line {frame.line}</button> : <p className="mt-2 text-sm text-slate-400">not found in this folder</p>}</li>)}</ul></>}
    </>}
  </div>

  async function readSelection(fileList: FileList | null) {
    if (!fileList) return
    setLoading(true)
    setError('')
    setSelectedPath(null)
    setActiveLine(null)
    setTraceFrames(null)
    setTraceText('')
    const candidates = Array.from(fileList)
    const skipped = candidates.filter((file) => shouldSkipPath(file.webkitRelativePath || file.name)).length
    const supported = candidates.filter((file) => {
      const path = file.webkitRelativePath || file.name
      return !shouldSkipPath(path) && isSupportedFile(path)
    })

    setSummary({ supported: supported.length, skipped, unsupported: candidates.length - skipped - supported.length })
    if (supported.length === 0) {
      setFiles(null)
      setSummary({ supported: 0, skipped, unsupported: candidates.length - skipped })
      setError('No supported code files were found. Choose a folder containing JavaScript or TypeScript files.')
      setLoading(false)
      return
    }

    try {
      const contents = await Promise.all(supported.map(async (file) => ({
        path: file.webkitRelativePath || file.name,
        content: await file.text(),
      })))
      setFiles(contents)
    } catch {
      setFiles([])
      setError('Some files could not be read. Please choose the folder again.')
    }
    setLoading(false)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div
        className={`rounded-2xl border-2 border-dashed p-12 text-center transition-colors ${dragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white'}`}
        onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => { event.preventDefault(); setDragging(false); void readSelection(event.dataTransfer.files) }}
      >
        <div aria-hidden="true" className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl text-blue-700">↥</div>
        <h2 className="text-xl font-semibold">Choose a code folder to map</h2>
        <p className="mt-2 text-sm text-slate-600">Drop a folder here, or choose it from your computer.</p>
        <input
          ref={inputRef}
          aria-label="Choose folder"
          className="sr-only"
          type="file"
          webkitdirectory=""
          multiple
          onChange={(event) => { void readSelection(event.currentTarget.files); event.currentTarget.value = '' }}
        />
        <button className="mt-6 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 focus:outline-2 focus:outline-offset-2 focus:outline-blue-700" onClick={() => inputRef.current?.click()} type="button">
          Choose folder
        </button>
        <p className="mt-4 text-xs text-slate-500">JavaScript and TypeScript files are read locally in your browser.</p>
      </div>

      {loading && <p className="mt-6 text-sm text-slate-600">Loading folder…</p>}
      {summary && <p aria-live="polite" className="mt-6 text-sm text-slate-700">Found {summary.supported} supported {summary.supported === 1 ? 'file' : 'files'}. Ignored {summary.skipped.toLocaleString()} {summary.skipped === 1 ? 'file' : 'files'} in skipped folders{summary.unsupported ? `; ${summary.unsupported.toLocaleString()} other unsupported ${summary.unsupported === 1 ? 'file' : 'files'}.` : '.'}</p>}
      {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      {files.length > 0 && <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5"><h3 className="font-semibold">Files ready</h3><p className="mt-1 text-sm text-slate-600">{files.length.toLocaleString()} file contents loaded.</p></div>}
      {files.length > 0 && <p aria-live="polite" className="mt-3 text-sm text-slate-600">{dependencyMap.edges.length.toLocaleString()} imports found across {(files.length - dependencyMap.skippedTestFiles).toLocaleString()} files, {dependencyMap.unresolved.length.toLocaleString()} unresolved ({dependencyMap.assets.length.toLocaleString()} assets; {dependencyMap.skippedTestFiles.toLocaleString()} test files skipped).</p>}
      {files.length > 0 && <section className="mt-8" aria-label="Risk table">
        <h3 className="text-lg font-semibold">Risk Map</h3>
        <p className="mt-1 text-sm text-slate-600">danger = messiness x importance / 10</p>
        <p className="mt-1 text-sm text-slate-600">An uncalibrated, folder-relative prioritisation aid. Not a defect prediction.</p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600"><tr>
              {['Path', 'Lines', 'Branches', 'Imported by', 'Messiness', 'Importance', 'Danger score', 'Label'].map((heading) => <th className="px-4 py-3" key={heading}>{heading}</th>)}
            </tr></thead>
            <tbody>{riskRows.map((row) => <tr aria-selected={selectedPath === row.path} className={`cursor-pointer border-t border-slate-100 hover:bg-blue-50 ${selectedPath === row.path ? 'bg-blue-50' : ''}`} key={row.path} onClick={() => setSelectedPath(row.path)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedPath(row.path) } }} tabIndex={0}>
              <td className="max-w-sm break-all px-4 py-3 font-mono text-xs">{row.path}</td>
              <td className="px-4 py-3 tabular-nums">{row.lineCount}</td>
              <td className="px-4 py-3 tabular-nums">{row.branchCount}</td>
              <td className="px-4 py-3 tabular-nums">{row.importedByCount}</td>
              <td className="px-4 py-3 tabular-nums">{row.messiness.toFixed(1)}</td>
              <td className="px-4 py-3 tabular-nums">{row.importance.toFixed(1)}</td>
              <td className="px-4 py-3 font-semibold tabular-nums">{row.danger.toFixed(1)}</td>
              <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${row.label === 'LOW' ? 'bg-green-100 text-green-800' : row.label === 'MEDIUM' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>{row.label}</span></td>
            </tr>)}</tbody>
          </table>
        </div>
        {selectedPath && (() => {
          const selectedFile = files.find((file) => file.path === selectedPath)
          return selectedFile ? <CodeViewer path={selectedFile.path} source={selectedFile.content} edges={dependencyMap.edges} totalFiles={files.length} focusLine={activeLine} onSelectFile={setSelectedPath} onClose={() => setSelectedPath(null)} /> : null
        })()}
      </section>}
    </div>
  )
}
