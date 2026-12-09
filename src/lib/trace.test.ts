import { describe, expect, it } from 'vitest'
import { matchFrames, parseTrace, traceSummary } from './trace'

describe('stack traces', () => {
  it('parses Node frames with function and parentheses', () => { expect(parseTrace('at calculateTotal (/path/lib/pricing.js:58:12)')[0]).toMatchObject({ file: '/path/lib/pricing.js', line: 58, column: 12, fn: 'calculateTotal' }) })
  it('parses Chrome @ frames', () => { expect(parseTrace('calculateTotal@/path/lib/pricing.js:58:12')[0]).toMatchObject({ file: '/path/lib/pricing.js', fn: 'calculateTotal' }) })
  it('ignores lines without line and column', () => { expect(parseTrace('Error: broken\nat calculateTotal (/path/lib/pricing.js)')).toEqual([]) })
  it('parses Windows paths', () => { expect(parseTrace('at f (C:\\work\\src\\deps.ts:4:7)')[0]).toMatchObject({ file: 'C:\\work\\src\\deps.ts', line: 4, column: 7 }) })
  it('matches suffixes', () => { expect(matchFrames(parseTrace('/Users/x/project/src/lib/deps.ts:58:12'), ['src/lib/deps.ts'])[0].matchedPath).toBe('src/lib/deps.ts') })
  it('prefers the longest suffix', () => { expect(matchFrames(parseTrace('/root/project/src/lib/deps.ts:1:2'), ['deps.ts', 'lib/deps.ts', 'src/lib/deps.ts'])[0].matchedPath).toBe('src/lib/deps.ts') })
  it('matches absolute paths by trailing path segments', () => { expect(matchFrames(parseTrace('/Users/example/project/src/lib/deps.ts:58:12'), ['code-map/src/lib/deps.ts'])[0].matchedPath).toBe('code-map/src/lib/deps.ts') })
  it('matches application entry paths by trailing segments', () => { expect(matchFrames(parseTrace('/Users/example/project/src/App.tsx:8:2'), ['code-map/src/App.tsx'])[0].matchedPath).toBe('code-map/src/App.tsx') })
  it('matches Windows paths against relative paths', () => { expect(matchFrames(parseTrace('C:\\work\\app\\src\\lib\\deps.ts:58:12'), ['code-map/src/lib/deps.ts'])[0].matchedPath).toBe('code-map/src/lib/deps.ts') })
  it('prefers the candidate with the longer matching folder suffix', () => { expect(matchFrames(parseTrace('/root/project/src/lib/risk.ts:1:2'), ['test/risk.ts', 'src/lib/risk.ts'])[0].matchedPath).toBe('src/lib/risk.ts') })
  it('returns null when the filename is absent', () => { expect(matchFrames(parseTrace('/root/project/absent.ts:1:2'), ['src/deps.ts'])[0].matchedPath).toBeNull() })
  it('breaks equal suffix ties deterministically', () => { expect(matchFrames(parseTrace('/root/project/src/a.ts:1:2'), ['z/src/a.ts', 'b/src/a.ts'])[0].matchedPath).toBe('b/src/a.ts') })
  it('leaves unmatched files null', () => { expect(matchFrames(parseTrace('/nope.ts:1:2'), ['src/deps.ts'])[0].matchedPath).toBeNull() })
  it('summarizes matched frames', () => { const frames = matchFrames(parseTrace('/root/src/a.ts:1:2\n/nope.ts:3:4'), ['src/a.ts']); expect(traceSummary(frames)).toEqual({ total: 2, matched: 1, unmatched: 1 }) })
  it('matches all five frames in the example trace against a loaded folder', () => {
    const example = ['Error: failed to load pricing', '    at calculateTotal (/Users/example/project/src/lib/deps.ts:58:12)', '    at Object.<anonymous> (/Users/example/project/src/lib/deps.ts:41:9)', 'calculateTotal@/Users/example/project/src/lib/deps.ts:22:3', '/Users/example/project/src/lib/deps.ts:10:1', '    at render (/Users/example/project/src/App.tsx:8:2)'].join('\n')
    expect(traceSummary(matchFrames(parseTrace(example), ['code-map/src/lib/deps.ts', 'code-map/src/App.tsx']))).toEqual({ total: 5, matched: 5, unmatched: 0 })
  })

  it('returns no frames for an empty trace', () => { expect(parseTrace('')).toEqual([]) })
  it('parses and matches a frame with a line number and no column', () => {
    const frames = parseTrace('src/lib/deps.ts:58')
    expect(frames[0]).toMatchObject({ file: 'src/lib/deps.ts', line: 58, column: null })
    expect(matchFrames(frames, ['src/lib/deps.ts'])[0].matchedPath).toBe('src/lib/deps.ts')
  })
  it('parses paths containing spaces', () => {
    expect(parseTrace('at run (/home/user/my project/deps.ts:7:3)')[0]).toMatchObject({ file: '/home/user/my project/deps.ts', line: 7, column: 3 })
  })
  it('matches a relative trace path directly', () => {
    expect(matchFrames(parseTrace('src/lib/deps.ts:4:2'), ['src/lib/deps.ts'])[0].matchedPath).toBe('src/lib/deps.ts')
  })
  it('matches a Windows drive path to the loaded relative path', () => {
    expect(matchFrames(parseTrace('C:\\work\\app\\src\\lib\\deps.ts:4:2'), ['src/lib/deps.ts'])[0].matchedPath).toBe('src/lib/deps.ts')
  })
})
