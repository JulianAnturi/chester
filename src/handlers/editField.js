export function editField(state, field, ch, key) {
    let text = state[field] || ''
    let cur = state.cursor[field] || 0

    if (!key) return state

    if (key.name === 'left') {
        cur = Math.max(0, cur - 1)
    }

    else if (key.name === 'right') {
        cur = Math.max(text.length, cur + 1)
    }
    else if (key.name === 'backspace' && cur > 0) {
        text = text.slice(0, cur - 1) + text.slice(cur)
        cur--
    }
    else if (key.name === 'delete') {
        text = text.slice(0, cur) + text.slice(cur + 1)
    }
    else if (typeof ch === 'string' &&
        ch.length > 0 &&
        !key.ctrl &&
        !key.meta
    ) {
        text = text.slice(0, cur) + ch + text.slice(cur)
        cur += ch.length
    }

    state[field] = text
    state.cursor[field] = cur
    return state;
}