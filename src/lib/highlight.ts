/** Replace comments and string literals with spaces while preserving line breaks and offsets. */
export function stripCommentsAndStrings(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|(['"`])(?:\\.|(?!\1)[^\\])*?\1/g, (token) => token.replace(/[^\r\n]/g, ' '))
}

/** Return 1-based line numbers whose code contains a branching token. */
export function branchLines(source: string): Set<number> {
  if (typeof source !== 'string' || source.length === 0) return new Set()
  const lines = stripCommentsAndStrings(source).split(/\r?\n/)
  const result = new Set<number>()
  const token = /\b(?:if|else|for|while|case|catch|switch)\b|&&|\|\||\?/g
  lines.forEach((line, index) => { if (token.test(line)) result.add(index + 1) })
  return result
}
