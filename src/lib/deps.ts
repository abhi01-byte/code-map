export type DependencyMap = {
  edges: { from: string; to: string }[]
  importedByCount: Record<string, number>
  unresolved: { from: string; importPath: string }[]
  assets: { from: string; importPath: string }[]
  skippedTestFiles: number
}

const importPattern = /^\s*(?:import\s+(?:[^'";]*?\s+from\s*)?|export\s+(?:[^'";]*?\s+from\s*)?)(['"])([^'"\r\n]+)\1|^\s*(?:require\s*\(\s*(['"])([^'"\r\n]+)\3\s*\)|import\s*\(\s*(['"])([^'"\r\n]+)\5\s*\))/gm

export function extractImports(source: string): string[] {
  if (typeof source !== 'string') return []
  const imports: string[] = []
  for (const match of source.matchAll(importPattern)) {
    const path = match[2] ?? match[4] ?? match[6]
    if (path.startsWith('.') || path.startsWith('/')) imports.push(path)
  }
  return imports
}

function normalisePath(path: string): string {
  const absolute = path.startsWith('/')
  const parts: string[] = []
  for (const part of path.replace(/\\/g, '/').split('/')) {
    if (!part || part === '.') continue
    if (part === '..') {
      if (parts.length && parts[parts.length - 1] !== '..') parts.pop()
      else if (!absolute) parts.push('..')
    } else parts.push(part)
  }
  return `${absolute ? '/' : ''}${parts.join('/')}` || (absolute ? '/' : '.')
}

export function resolveImport(fromPath: string, importPath: string, allPaths: string[]): string | null {
  if (typeof fromPath !== 'string' || typeof importPath !== 'string' || !Array.isArray(allPaths)) return null
  if (!(importPath.startsWith('./') || importPath.startsWith('../') || importPath.startsWith('/'))) return null
  const from = normalisePath(fromPath)
  const base = importPath.startsWith('/') ? normalisePath(importPath) : normalisePath(`${from.slice(0, from.lastIndexOf('/') + 1)}${importPath}`)
  const paths = allPaths.filter((path): path is string => typeof path === 'string').map(normalisePath)
  const exact = paths.find((path) => path === base)
  if (exact) return exact

  const candidates = /\.[^/]+$/.test(base)
    ? []
    : ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.mts', '.cts'].map((extension) => `${base}${extension}`).concat(
      ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.mts', '.cts'].map((extension) => `${base}/index${extension}`),
    )
  return candidates.find((candidate) => paths.includes(candidate)) ?? null
}

export function buildDependencyMap(files: { path: string; content: string }[]): DependencyMap {
  const edges: DependencyMap['edges'] = []
  const unresolved: DependencyMap['unresolved'] = []
  const assets: DependencyMap['assets'] = []
  const importedByCount: Record<string, number> = {}
  if (!Array.isArray(files)) return { edges, importedByCount, unresolved, assets, skippedTestFiles: 0 }
  const usable = files.filter((file): file is { path: string; content: string } => Boolean(file && typeof file.path === 'string' && typeof file.content === 'string'))
  const production = usable.filter((file) => !/\.(?:test|spec)\.[^/\\.]+$/i.test(file.path))
  const allPaths = production.map((file) => file.path)
  const assetExtension = /\.(?:css|scss|json|svg|png|jpg|less|sass|woff2?)$/i
  for (const file of production) {
    for (const importPath of extractImports(file.content)) {
      if (assetExtension.test(importPath)) {
        assets.push({ from: file.path, importPath })
        continue
      }
      const to = resolveImport(file.path, importPath, allPaths)
      if (to) {
        edges.push({ from: file.path, to })
        importedByCount[to] = (importedByCount[to] ?? 0) + 1
      } else unresolved.push({ from: file.path, importPath })
    }
  }
  return { edges, importedByCount, unresolved, assets, skippedTestFiles: usable.length - production.length }
}

function stripCommentsAndStrings(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|(['"`])(?:\\.|(?!\1)[^\\])*?\1/g, (token) => ' '.repeat(token.length))
}

export function countBranches(source: string): number {
  if (typeof source !== 'string') return 0
  const clean = stripCommentsAndStrings(source)
  const keywords = clean.match(/\b(?:if|else|for|while|case|catch|switch)\b/g)?.length ?? 0
  const operators = clean.match(/&&|\|\||\?/g)?.length ?? 0
  return keywords + operators
}
