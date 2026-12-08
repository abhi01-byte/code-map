import { describe, expect, it } from 'vitest'
import { blastSummary, directDependents, transitiveDependents } from './blast'

describe('blast radius helpers', () => {
  it('returns an empty list for a file with no dependents', () => {
    expect(transitiveDependents('A', [{ from: 'A', to: 'X' }])).toEqual([])
    expect(directDependents('A', [{ from: 'A', to: 'X' }])).toEqual([])
  })

  it('returns both direct importers at depth 1', () => {
    const edges = [{ from: 'B', to: 'A' }, { from: 'C', to: 'A' }]
    expect(directDependents('A', edges)).toEqual(['B', 'C'])
    expect(transitiveDependents('A', edges)).toEqual([{ path: 'B', depth: 1 }, { path: 'C', depth: 1 }])
  })

  it('walks a chain and assigns depth by distance', () => {
    expect(transitiveDependents('A', [{ from: 'B', to: 'A' }, { from: 'C', to: 'B' }]))
      .toEqual([{ path: 'B', depth: 1 }, { path: 'C', depth: 2 }])
  })

  it('does not double-count a file in a diamond dependency', () => {
    const edges = [{ from: 'B', to: 'A' }, { from: 'C', to: 'A' }, { from: 'D', to: 'B' }, { from: 'D', to: 'C' }]
    expect(transitiveDependents('A', edges)).toEqual([{ path: 'B', depth: 1 }, { path: 'C', depth: 1 }, { path: 'D', depth: 2 }])
  })

  it('terminates on cycles and never includes targetPath', () => {
    const edges = [{ from: 'B', to: 'A' }, { from: 'A', to: 'B' }, { from: 'C', to: 'B' }]
    expect(transitiveDependents('A', edges)).toEqual([{ path: 'B', depth: 1 }, { path: 'C', depth: 2 }])
    expect(transitiveDependents('A', [{ from: 'A', to: 'A' }])).toEqual([])
  }, 1000)

  it('calculates project percentage rounded to a whole number', () => {
    const edges = [{ from: 'B', to: 'A' }, { from: 'C', to: 'B' }]
    expect(blastSummary('A', edges, 3)).toEqual({ direct: 1, total: 2, percentOfProject: 67 })
  })
})
