export type TraceFrame = { raw: string; file: string | null; line: number | null; column: number | null; fn: string | null }
export type MatchedTraceFrame = TraceFrame & { matchedPath: string | null }

export function parseTrace(text: string): TraceFrame[] {
  const frames: TraceFrame[] = []
  for (const raw of text.split(/\r?\n/)) {
    let before = raw.trim().replace(/\)$/, '')
    let fn: string | null = null
    if (before.startsWith('at ')) {
      before = before.slice(3).trim()
      const paren = before.match(/^(.*?)\s+\((.*)$/)
      if (paren) { fn = paren[1].trim() || null; before = paren[2] }
    } else if (before.includes('@')) {
      const at = before.indexOf('@')
      fn = before.slice(0, at).trim() || null
      before = before.slice(at + 1).trim()
    }
    const lastColon = before.lastIndexOf(':')
    const finalNumber = before.slice(lastColon + 1)
    if (lastColon < 0 || !/^\d+$/.test(finalNumber)) continue
    let file = before.slice(0, lastColon)
    let line = Number(finalNumber)
    let column: number | null = null
    const priorColon = file.lastIndexOf(':')
    if (priorColon >= 0 && /^\d+$/.test(file.slice(priorColon + 1))) {
      column = line
      line = Number(file.slice(priorColon + 1))
      file = file.slice(0, priorColon)
    }
    frames.push({ raw, file: file || null, line, column, fn })
  }
  return frames
}

function segments(path: string): string[] { return path.replace(/\\/g, '/').split('/').filter(Boolean).map((part) => part.toLowerCase()) }

export function matchFrames(frames: TraceFrame[], allPaths: string[]): MatchedTraceFrame[] {
  try {
    return frames.map((frame) => {
      if (!frame.file) return { ...frame, matchedPath: null }
      const target = segments(frame.file)
      let best: { path: string; common: number; count: number; sort: string } | null = null
      for (const path of allPaths) {
        const known = segments(path)
        if (!known.length || !target.length || known[known.length - 1] !== target[target.length - 1]) continue
        let common = 0
        while (common < known.length && common < target.length && known[known.length - 1 - common] === target[target.length - 1 - common]) common += 1
        if (common < 1) continue
        const candidate = { path, common, count: known.length, sort: path.toLowerCase() }
        if (!best || candidate.common > best.common || (candidate.common === best.common && (candidate.count < best.count || (candidate.count === best.count && candidate.sort < best.sort)))) best = candidate
      }
      return { ...frame, matchedPath: best?.path ?? null }
    })
  } catch { return frames.map((frame) => ({ ...frame, matchedPath: null })) }
}

export function traceSummary(matched: MatchedTraceFrame[]) {
  const count = matched.filter((frame) => frame.matchedPath !== null).length
  return { total: matched.length, matched: count, unmatched: matched.length - count }
}
