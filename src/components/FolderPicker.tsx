import { useRef, useState } from 'react'
import { isSupportedFile, shouldSkipPath } from '../lib/files'
import { buildDependencyMap } from '../lib/deps'

type SelectedFile = { path: string; content: string }

export default function FolderPicker() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<SelectedFile[]>([])
  const [selected, setSelected] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState<{ supported: number; skipped: number; unsupported: number } | null>(null)
  const dependencyMap = buildDependencyMap(files)

  async function readSelection(fileList: FileList | null) {
    if (!fileList) return
    setSelected(true)
    setError('')
    const candidates = Array.from(fileList)
    const skipped = candidates.filter((file) => shouldSkipPath(file.webkitRelativePath || file.name)).length
    const supported = candidates.filter((file) => {
      const path = file.webkitRelativePath || file.name
      return !shouldSkipPath(path) && isSupportedFile(path)
    })

    setSummary({ supported: supported.length, skipped, unsupported: candidates.length - skipped - supported.length })
    if (supported.length === 0) {
      setFiles([])
      setError('No supported code files were found. Choose a folder containing JavaScript or TypeScript files.')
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
  }

  return (
    <div className="mx-auto max-w-4xl">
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

      {!selected && <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">No folder chosen yet. Choose a folder to see its files here.</div>}
      {summary && <p aria-live="polite" className="mt-6 text-sm text-slate-700">Found {summary.supported} supported {summary.supported === 1 ? 'file' : 'files'}. Ignored {summary.skipped.toLocaleString()} {summary.skipped === 1 ? 'file' : 'files'} in skipped folders{summary.unsupported ? `; ${summary.unsupported.toLocaleString()} other unsupported ${summary.unsupported === 1 ? 'file' : 'files'}.` : '.'}</p>}
      {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      {files.length > 0 && <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5"><h3 className="font-semibold">Files ready</h3><p className="mt-1 text-sm text-slate-600">{files.length.toLocaleString()} file contents loaded.</p></div>}
      {files.length > 0 && <p aria-live="polite" className="mt-3 text-sm text-slate-600">{dependencyMap.edges.length.toLocaleString()} imports found across {(files.length - dependencyMap.skippedTestFiles).toLocaleString()} files, {dependencyMap.unresolved.length.toLocaleString()} unresolved ({dependencyMap.assets.length.toLocaleString()} assets; {dependencyMap.skippedTestFiles.toLocaleString()} test files skipped).</p>}
    </div>
  )
}
