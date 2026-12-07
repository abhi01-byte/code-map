import { describe, expect, it } from 'vitest'
import { fileExtension, isSupportedFile, shouldSkipPath, summariseFiles } from './files'

describe('file helpers', () => {
  it('matches supported extensions case-insensitively', () => {
    for (const path of ['src/app.js', 'src/App.JSX', 'a.mjs', 'a.cjs', 'a.ts', 'a.tsx', 'a.mts', 'a.cts']) {
      expect(isSupportedFile(path), path).toBe(true)
    }
    expect(isSupportedFile('README.md')).toBe(false)
    expect(fileExtension('src/Thing.TSX')).toBe('.tsx')
    expect(fileExtension('README')).toBe('')
  })

  it('skips junk directory segments without matching partial names', () => {
    for (const path of ['src/node_modules/pkg/index.js', '.git/config', 'dist/app.js', 'build/out.js', 'coverage/report.js', '.next/cache.js', 'vendor/lib.ts']) {
      expect(shouldSkipPath(path), path).toBe(true)
    }
    expect(shouldSkipPath('src/distribution/app.js')).toBe(false)
    expect(shouldSkipPath('src/myvendor.ts')).toBe(false)
  })

  it('summarises supported, skipped, and unsupported paths', () => {
    expect(summariseFiles(['src/app.ts', 'src/view.jsx', 'node_modules/pkg/index.js', 'README.md', 'dist/out.css'])).toEqual({
      supported: 2,
      skipped: 2,
      unsupported: 1,
    })
  })
})
