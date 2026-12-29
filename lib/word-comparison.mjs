// Keep punctuation and whitespace so concatenating either column recovers the input.
function tokenize(text) {
  return text.match(/[\p{L}\p{M}\p{N}]+|\s+|[^\s]/gu) ?? []
}

export function compareWords(original, proposed) {
  const a = tokenize(original), b = tokenize(proposed)
  let start = 0, endA = a.length, endB = b.length
  while (start < endA && start < endB && a[start] === b[start]) start++
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--
    endB--
  }
  const before = [], after = []
  function push(parts, text, changed = false) {
    if (!text) return
    const last = parts[parts.length - 1]
    if (last?.changed === changed) last.text += text
    else parts.push({ text, changed })
  }
  const common = text => { push(before, text); push(after, text) }
  common(a.slice(0, start).join(''))

  // Bound memory on exceptionally long, dissimilar lines. Never diff entire documents here.
  const width = endB - start + 1
  const cells = (endA - start + 1) * width
  if (cells > 250000) {
    push(before, a.slice(start, endA).join(''), true)
    push(after, b.slice(start, endB).join(''), true)
  } else {
    const lengths = new Uint16Array(cells)
    const at = (i, j) => (i - start) * width + j - start
    for (let i = endA - 1; i >= start; i--) {
      for (let j = endB - 1; j >= start; j--) {
        lengths[at(i, j)] = a[i] === b[j] ? 1 + lengths[at(i + 1, j + 1)]
          : Math.max(lengths[at(i + 1, j)], lengths[at(i, j + 1)])
      }
    }
    let i = start, j = start
    while (i < endA || j < endB) {
      if (i < endA && j < endB && a[i] === b[j]) {
        common(a[i++])
        j++
      } else if (j === endB || (i < endA && lengths[at(i + 1, j)] >= lengths[at(i, j + 1)])) {
        push(before, a[i++], true)
      } else push(after, b[j++], true)
    }
  }
  common(a.slice(endA).join(''))
  return { before, after }
}
