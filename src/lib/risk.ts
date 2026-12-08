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
  if (maxImportedByCount <= 0) return 0
  return round1(Math.min(10, Math.max(0, importedByCount / maxImportedByCount * 10)))
}

export function dangerScore(messiness: number, importance: number): { score: number; label: 'LOW' | 'MEDIUM' | 'HIGH' } {
  const score = round1(messiness * importance / 10)
  return { score, label: score < 3 ? 'LOW' : score < 7 ? 'MEDIUM' : 'HIGH' }
}

export function analyseFiles(files: RiskFile[], edges: RiskEdge[], importedByCount: Record<string, number>): AnalysedFile[] {
  const counts = new Map<string, number>()
  for (const edge of edges) counts.set(edge.to, (counts.get(edge.to) ?? 0) + 1)
  const maxImportedByCount = Math.max(0, ...files.map(({ path }) => importedByCount[path] ?? counts.get(path) ?? 0))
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
