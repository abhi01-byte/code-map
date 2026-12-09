export type DependencyMap = {
  edges: { from: string; to: string }[]
  importedByCount: Record<string, number>
  unresolved: { from: string; importPath: string }[]
  assets: { from: string; importPath: string }[]
  skippedTestFiles: number
}

import { stripCommentsAndStrings } from './highlight'

export function extractImports(source: string): string[] {
  if (typeof source !== 'string') return []
  const imports: string[] = []
  const masked = source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|(['"`])(?:\\.|(?!\1)[^\\])*?\1/g, (token, quote: string | undefined) => {
    if (quote && (token.startsWith("'") || token.startsWith('"'))) return token
    return token.replace(/[^\r\n]/g, ' ')
  })
  const pattern = /^\s*(import|export)\b|\b(?:import|require)\s*\(/gm
  for (const match of masked.matchAll(pattern)) {
    const start = match.index!
    const keyword = match[1] ?? (match[0].includes('require') ? 'require' : 'import')
    const lineStart = masked.lastIndexOf('\n', start) + 1
    if (/^\s*import\s+(?:type\s+)?[$\w]+\s*=\s*$/.test(masked.slice(lineStart, start))) continue
    let cursor = masked.indexOf(keyword, start) + keyword.length
    const limit = Math.min(source.length, cursor + 10000)
    while (cursor < limit && /\s/.test(masked[cursor])) cursor++
    if ((keyword === 'import' || keyword === 'require') && masked[cursor] === '(') {
      cursor++
      while (cursor < limit && /\s/.test(masked[cursor])) cursor++
    } else {
      const end = masked.slice(cursor, limit).search(/[;]/)
      const statementEnd = end < 0 ? limit : cursor + end
      const from = masked.slice(cursor, statementEnd).lastIndexOf('from')
      if (from >= 0) cursor += from + 4
      while (cursor < limit && /\s/.test(masked[cursor])) cursor++
    }
    const quote = source[cursor]
    if (quote !== "'" && quote !== '"') continue
    let end = cursor + 1
    while (end < limit && (source[end] !== quote || source[end - 1] === '\\')) end++
    if (end >= limit) continue
    const path = source.slice(cursor + 1, end)
    if (path.startsWith('.') || path.startsWith('/')) imports.push(path)
  }
  const importEquals = /^\s*import\s+(?:type\s+)?[$\w]+\s*=\s*require\s*\(\s*(['"])([^'"]+)\1\s*\)/gm
  for (const match of masked.matchAll(importEquals)) {
    const path = match[2]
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
  // File paths supplied by the folder picker are rooted at the selected folder.
  // A relative import that normalises above that root is outside the project.
  if (!importPath.startsWith('/') && (base === '..' || base.startsWith('../'))) return null
  const paths = allPaths.filter((path): path is string => typeof path === 'string').map(normalisePath)
  const exact = paths.find((path) => path === base)
  if (exact) return exact

  const extensions = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.mts', '.cts']
  const esmSourceExtensions = ['.js', '.jsx', '.mjs', '.cjs']
  const explicitExtension = base.match(/\.(?:[^/.]+)$/)?.[0]
  const candidates = explicitExtension
    ? (esmSourceExtensions.includes(explicitExtension)
      ? [base.slice(0, -explicitExtension.length) + '.ts', base.slice(0, -explicitExtension.length) + '.tsx', base.slice(0, -explicitExtension.length) + '.mts', base.slice(0, -explicitExtension.length) + '.cts']
      : [])
    : extensions.map((extension) => `${base}${extension}`).concat(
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
      const from = normalisePath(file.path)
      const target = importPath.startsWith('/')
        ? normalisePath(importPath)
        : normalisePath(`${from.slice(0, from.lastIndexOf('/') + 1)}${importPath}`)
      if (!importPath.startsWith('/') && (target === '..' || target.startsWith('../'))) continue
      const to = resolveImport(file.path, importPath, allPaths)
      if (to) {
        edges.push({ from: file.path, to })
        importedByCount[to] = (importedByCount[to] ?? 0) + 1
      } else unresolved.push({ from: file.path, importPath })
    }
  }
  return { edges, importedByCount, unresolved, assets, skippedTestFiles: usable.length - production.length }
}

export function countBranches(source: string): number {
  if (typeof source !== 'string') return 0
  const clean = stripCommentsAndStrings(source)
  const keywords = clean.match(/\b(?:if|else|for|while|case|catch|switch)\b/g)?.length ?? 0
  const operators = clean.match(/&&|\|\||\?/g)?.length ?? 0
  return keywords + operators
}
