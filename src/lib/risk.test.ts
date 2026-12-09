import { describe, expect, it } from 'vitest'
import { analyseFiles, dangerScore, importanceScore, messinessScore } from './risk'

describe('risk scoring', () => {
  it('scales messiness linearly from zero to 40 branches per 100 lines', () => {
    expect(messinessScore(0, 100)).toBe(0)
    expect(messinessScore(20, 100)).toBe(5)
    expect(messinessScore(40, 100)).toBe(10)
    expect(messinessScore(80, 100)).toBe(10)
    expect(messinessScore(1, 41)).toBe(0.6)
    expect(messinessScore(15, 15)).toBe(10)
  })
  it('scales importance against the folder maximum', () => {
    expect(importanceScore(0, 5)).toBe(0)
    expect(importanceScore(5, 5)).toBe(10)
    expect(importanceScore(5, 0)).toBe(0)
  })
  it('applies the documented danger boundaries', () => {
    expect(dangerScore(6, 9).score).toBe(5.4)
    expect(dangerScore(5, 6).label).toBe('MEDIUM')
    expect(dangerScore(3, 10).label).toBe('MEDIUM')
    expect(dangerScore(7, 10).label).toBe('HIGH')
    expect(dangerScore(2.9, 10).label).toBe('LOW')
  })
  it('keeps an unimported messy file low risk', () => {
    expect(analyseFiles([{ path: 'messy.ts', content: 'if(x){}\n'.repeat(10) }], [], {})[0].label).toBe('LOW')
  })
  it('keeps a tidy highly imported file below high risk', () => {
    const row = analyseFiles([{ path: 'tidy.ts', content: 'const value = 1\n' }], [], { 'tidy.ts': 20 })[0]
    expect(row.importance).toBe(10)
    expect(row.label).toBe('LOW')
  })

  it('handles a zero-line file and clamps messiness at ten', () => {
    expect(analyseFiles([{ path: 'empty.ts', content: '' }], [], {})[0].lineCount).toBe(0)
    expect(messinessScore(1, 0)).toBe(10)
    expect(messinessScore(100, 1)).toBe(10)
    expect(messinessScore(0, 0)).toBe(0)
  })

  it('assigns zero importance when every file has no imports', () => {
    expect(analyseFiles([{ path: 'a.ts', content: 'if (x) {}' }, { path: 'b.ts', content: '' }], [], {}).map((row) => row.importance)).toEqual([0, 0])
  })

  it('assigns labels after rounding danger scores to one decimal place', () => {
    expect(dangerScore(2.94, 10).label).toBe('LOW')
    expect(dangerScore(2.99, 10).label).toBe('MEDIUM')
    expect(dangerScore(3, 10).label).toBe('MEDIUM')
    expect(dangerScore(6.94, 10).label).toBe('MEDIUM')
    expect(dangerScore(6.99, 10).label).toBe('HIGH')
    expect(dangerScore(7, 10).label).toBe('HIGH')
    expect(dangerScore(10, 10).label).toBe('HIGH')
  })

  it('treats non-finite danger inputs as zero', () => {
    expect(dangerScore(Number.NaN, 10)).toEqual({ score: 0, label: 'LOW' })
    expect(dangerScore(Number.POSITIVE_INFINITY, 10)).toEqual({ score: 0, label: 'LOW' })
  })
})
