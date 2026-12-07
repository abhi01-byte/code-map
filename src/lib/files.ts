const supportedExtensions = new Set(['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.mts', '.cts'])
const skippedSegments = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', '.next', 'vendor'])

export function fileExtension(path: string): string {
  const fileName = path.split(/[\\/]/).pop() ?? ''
  const dot = fileName.lastIndexOf('.')
  return dot <= 0 ? '' : fileName.slice(dot).toLowerCase()
}

export function isSupportedFile(path: string): boolean {
  return supportedExtensions.has(fileExtension(path))
}

export function shouldSkipPath(path: string): boolean {
  return path.split(/[\\/]/).some((segment) => skippedSegments.has(segment.toLowerCase()))
}

export function summariseFiles(paths: string[]): { supported: number; skipped: number; unsupported: number } {
  let supported = 0
  let skipped = 0
  let unsupported = 0

  for (const path of paths) {
    if (shouldSkipPath(path)) skipped += 1
    else if (isSupportedFile(path)) supported += 1
    else unsupported += 1
  }

  return { supported, skipped, unsupported }
}
