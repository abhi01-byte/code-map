export type BlastEdge = { from: string; to: string }
export type Dependent = { path: string; depth: number }

export function directDependents(targetPath: string, edges: BlastEdge[]): string[] {
  if (typeof targetPath !== 'string' || !Array.isArray(edges)) return []
  return [...new Set(edges
    .filter((edge) => edge && typeof edge.from === 'string' && edge.to === targetPath)
    .map((edge) => edge.from)
    .filter((path) => path !== targetPath))].sort((a, b) => a.localeCompare(b))
}

export function transitiveDependents(targetPath: string, edges: BlastEdge[]): Dependent[] {
  if (typeof targetPath !== 'string' || !Array.isArray(edges)) return []
  const dependentsByDependency = new Map<string, Set<string>>()
  for (const edge of edges) {
    if (!edge || typeof edge.from !== 'string' || typeof edge.to !== 'string') continue
    const dependents = dependentsByDependency.get(edge.to) ?? new Set<string>()
    dependents.add(edge.from)
    dependentsByDependency.set(edge.to, dependents)
  }

  const visited = new Set<string>([targetPath])
  const results: Dependent[] = []
  let frontier = [targetPath]
  let depth = 0
  while (frontier.length) {
    depth += 1
    const next: string[] = []
    for (const dependency of frontier) {
      for (const path of dependentsByDependency.get(dependency) ?? []) {
        if (visited.has(path)) continue
        visited.add(path)
        next.push(path)
        results.push({ path, depth })
      }
    }
    frontier = next
  }
  return results.sort((a, b) => a.depth - b.depth || a.path.localeCompare(b.path))
}

export function blastSummary(targetPath: string, edges: BlastEdge[], totalFiles: number): { direct: number; total: number; percentOfProject: number } {
  const direct = directDependents(targetPath, edges).length
  const total = transitiveDependents(targetPath, edges).length
  const percentOfProject = Number.isFinite(totalFiles) && totalFiles > 0 ? Math.round(total / totalFiles * 100) : 0
  return { direct, total, percentOfProject }
}
