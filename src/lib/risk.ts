import { countBranches } from './deps'

export type RiskFile = { path: string; content: string }
export type RiskEdge = { from: string; to: string }
export type AnalysedFile = {
  path: string
  lineCount: number
  branchCount: number
  importedByCount: number
  messiness: number
  importance: number
  danger: number
  label: 'LOW' | 'MEDIUM' | 'HIGH'
}

const round1 = (value: number) => Math.round(value * 10) / 10

export function messinessScore(branchCount: number, lineCount: number): number {
  const branchesPer100Lines = (branchCount / Math.max(lineCount, 1)) * 100
  return round1(Math.min(10, Math.max(0, branchesPer100Lines / 4)))
}

export function importanceScore(importedByCount: number, maxImportedByCount: number): number {
  if (!Number.isFinite(importedByCount) || !Number.isFinite(maxImportedByCount)) return 0
  if (maxImportedByCount <= 0) return 0
  return round1(Math.min(10, Math.max(0, importedByCount / maxImportedByCount * 10)))
}

// These scales are uncalibrated and folder-relative; a file's importance can change with the selected folder.
export function dangerScore(messiness: number, importance: number): { score: number; label: 'LOW' | 'MEDIUM' | 'HIGH' } {
  const safeMessiness = Number.isFinite(messiness) ? Math.min(10, Math.max(0, messiness)) : 0
  const safeImportance = Number.isFinite(importance) ? Math.min(10, Math.max(0, importance)) : 0
  const score = round1(safeMessiness * safeImportance / 10)
  return { score, label: score < 3 ? 'LOW' : score < 7 ? 'MEDIUM' : 'HIGH' }
}

export function analyseFiles(files: RiskFile[], edges: RiskEdge[], importedByCount: Record<string, number>): AnalysedFile[] {
  const counts = new Map<string, number>()
  for (const edge of edges) counts.set(edge.to, (counts.get(edge.to) ?? 0) + 1)
  let maxImportedByCount = 0
  for (const { path } of files) {
    const imported = importedByCount[path] ?? counts.get(path) ?? 0
    if (Number.isFinite(imported)) maxImportedByCount = Math.max(maxImportedByCount, imported)
  }
  return files.map(({ path, content }) => {
    const lineCount = content.length === 0 ? 0 : content.split(/\r\n|\n|\r/).length
    const branchCount = countBranches(content)
    const imported = importedByCount[path] ?? counts.get(path) ?? 0
    const messiness = messinessScore(branchCount, lineCount)
    const importance = importanceScore(imported, maxImportedByCount)
    const { score, label } = dangerScore(messiness, importance)
    return { path, lineCount, branchCount, importedByCount: imported, messiness, importance, danger: score, label }
  }).sort((a, b) => b.danger - a.danger || a.path.localeCompare(b.path))
}
