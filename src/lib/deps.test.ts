import { describe, expect, it } from 'vitest'
import { buildDependencyMap, countBranches, extractImports, resolveImport } from './deps'

describe('dependency helpers', () => {
  it('extracts local imports and ignores package imports', () => {
    expect(extractImports("import React from 'react'; import value from './value'; import './setup';"))
      .toEqual(['./value', './setup'])
  })

  it('resolves default imports and extension-less TypeScript paths', () => {
    expect(resolveImport('src/App.tsx', './utils', ['src/App.tsx', 'src/utils.ts'])).toBe('src/utils.ts')
    expect(buildDependencyMap([
      { path: 'src/App.tsx', content: "import utils from './utils'" },
      { path: 'src/utils.ts', content: '' },
    ]).edges).toEqual([{ from: 'src/App.tsx', to: 'src/utils.ts' }])
  })

  it('resolves a relative parent path from nested folders', () => {
    expect(resolveImport('src/components/Button.tsx', '../lib/helpers', ['src/lib/helpers.ts'])).toBe('src/lib/helpers.ts')
  })

  it('puts unresolved imports in unresolved instead of edges', () => {
    expect(buildDependencyMap([{ path: 'src/a.ts', content: "import missing from './missing'" }])).toEqual({
      edges: [], importedByCount: {}, unresolved: [{ from: 'src/a.ts', importPath: './missing' }],
    })
  })

  it('counts how many files import a target', () => {
    const result = buildDependencyMap([
      { path: 'src/a.ts', content: "import './shared'" },
      { path: 'src/b.ts', content: "export { value } from './shared'" },
      { path: 'src/shared.ts', content: '' },
    ])
    expect(result.importedByCount['src/shared.ts']).toBe(2)
  })

  it('counts branches and ignores comments and strings', () => {
    expect(countBranches("// if (ignored)\nconst text = 'if'; if (ready) run(); /* else */")).toBe(1)
    expect(countBranches('a && b || c')).toBe(2)
  })
})
