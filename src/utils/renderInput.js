export function renderInput(
  text = '',
  cursor = 0,
  focused = false,
  color = 'white'
) {
  if (!focused) {
    return `{${color}-fg}${text}{/}`
  }

  const safeCursor = Math.max(
    0,
    Math.min(cursor, text.length)
  )

  return (
    `{${color}-fg}${text.slice(0, safeCursor)}{/}` +
    `{inverse} {/}` +
    `{${color}-fg}${text.slice(safeCursor)}{/}`
  )
}