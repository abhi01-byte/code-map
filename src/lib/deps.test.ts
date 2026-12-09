import { describe, expect, it } from 'vitest'
import { buildDependencyMap, countBranches, extractImports, resolveImport } from './deps'

describe('dependency helpers', () => {
  it('extracts local imports and ignores package imports', () => {
    expect(extractImports("import React from 'react';\nimport value from './value';\nimport './setup';"))
      .toEqual(['./value', './setup'])
  })

  it('ignores path-like strings in arrays and detects a statement at line start', () => {
    expect(extractImports("const paths = ['./fixture'];\n  import value from './real';")).toEqual(['./real'])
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

  it('resolves TypeScript ESM imports whose specifier ends in a JavaScript extension', () => {
    expect(resolveImport('src/main.ts', './core/index.js', ['src/main.ts', 'src/core/index.ts'])).toBe('src/core/index.ts')
  })

  it('resolves extensionless directory imports to their index file', () => {
    expect(resolveImport('src/main.ts', './locales', ['src/main.ts', 'src/locales/index.tsx'])).toBe('src/locales/index.tsx')
  })

  it('puts unresolved imports in unresolved instead of edges', () => {
    expect(buildDependencyMap([{ path: 'src/a.ts', content: "import missing from './missing'" }])).toEqual({
      edges: [], importedByCount: {}, unresolved: [{ from: 'src/a.ts', importPath: './missing' }], assets: [], skippedTestFiles: 0,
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

  it('classifies style imports as assets', () => {
    expect(buildDependencyMap([{ path: 'src/main.ts', content: "import './style.css'" }])).toMatchObject({
      assets: [{ from: 'src/main.ts', importPath: './style.css' }], unresolved: [],
    })
  })

  it('excludes test and spec files from the dependency map', () => {
    expect(buildDependencyMap([
      { path: 'src/feature.test.ts', content: "import './missing'" },
      { path: 'src/feature.ts', content: '' },
      { path: 'src/other.spec.tsx', content: "import './also-missing'" },
    ])).toMatchObject({ edges: [], unresolved: [], skippedTestFiles: 2 })
  })

  it('counts branches and ignores comments and strings', () => {
    expect(countBranches("// if (ignored)\nconst text = 'if'; if (ready) run(); /* else */")).toBe(1)
    expect(countBranches('a && b || c')).toBe(2)
  })

  it('parses imports with either quote style and returns no imports for plain files', () => {
    expect(extractImports(`import x from "./double";\nimport y from './single';`)).toEqual(['./double', './single'])
    expect(extractImports('const value = 1')).toEqual([])
  })

  it('extracts type-only, multiline, dynamic, and export-from imports', () => {
    expect(extractImports(`import type { A }\n  from './types';\nexport { B }\n  from '../b';\nconst x = import(\n './lazy'\n);`)).toEqual(['./types', '../b', './lazy'])
  })

  it('extracts TypeScript import-equals require declarations', () => {
    expect(extractImports("import Foo = require('./foo')")).toEqual(['./foo'])
  })

  it('handles self imports and query or hash suffixes without throwing', () => {
    expect(() => resolveImport('src/self.ts', './self', ['src/self.ts'])).not.toThrow()
    expect(resolveImport('src/self.ts', './self', ['src/self.ts'])).toBe('src/self.ts')
    expect(() => resolveImport('src/main.ts', './foo#bar', ['src/foo.ts'])).not.toThrow()
    expect(() => resolveImport('src/main.ts', './foo?bar', ['src/foo.ts'])).not.toThrow()
  })

  it('ignores package and node built-in imports', () => {
    expect(extractImports("import React from 'react';\nimport fs from 'node:fs';")).toEqual([])
    expect(buildDependencyMap([{ path: 'src/main.ts', content: "import test from 'vitest'; import schema from 'zod'; import fs from 'node:fs';" }]))
      .toMatchObject({ edges: [], unresolved: [] })
  })

  it('ignores imports that escape the selected folder', () => {
    expect(buildDependencyMap([
      { path: 'src/main.ts', content: "import outside from '../../outside';" },
      { path: 'src/feature.ts', content: "import outside from '../../outside';" },
    ])).toMatchObject({ edges: [], unresolved: [] })
  })

  it('counts star and named re-exports as dependencies', () => {
    expect(buildDependencyMap([
      { path: 'src/index.ts', content: "export * from './all.js';\nexport { item } from './named.js';" },
      { path: 'src/all.ts', content: '' },
      { path: 'src/named.ts', content: '' },
    ])).toMatchObject({
      edges: [{ from: 'src/index.ts', to: 'src/all.ts' }, { from: 'src/index.ts', to: 'src/named.ts' }],
      unresolved: [],
    })
  })

  it('processes a 5000-line source file without throwing', () => {
    const source = "import value from './value';\n".repeat(5000)
    expect(() => extractImports(source)).not.toThrow()
    expect(extractImports(source)).toHaveLength(5000)
  })
})
