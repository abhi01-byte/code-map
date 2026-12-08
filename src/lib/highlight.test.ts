import { describe, expect, it } from 'vitest'
import { branchLines } from './highlight'

describe('branchLines', () => {
  it('highlights a line with if (', () => expect(branchLines('if (ready) run()')).toEqual(new Set([1])))
  it('highlights a line with &&', () => expect(branchLines('ready && enabled')).toEqual(new Set([1])))
  it('ignores a branching word inside a comment', () => expect(branchLines('// if (ignored)')).toEqual(new Set()))
  it('ignores a branching word inside a string', () => expect(branchLines("const word = 'if'" )).toEqual(new Set()))
  it('returns 1-based line numbers', () => expect(branchLines('const x = 1\nif (x) run()')).toEqual(new Set([2])))
  it('returns an empty set for an empty file', () => expect(branchLines('')).toEqual(new Set()))
})
