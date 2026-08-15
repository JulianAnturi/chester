import { moveWordLeft, moveWordRight, moveStart, moveEnd } from "../utils/cursorMovement.js";

export default function editField(state, fieldConfig, ch, key) {

    let field = fieldConfig.name ? fieldConfig.name : fieldConfig;
    let text = state[field] || ''
    let cur = state.cursor[field] || 0

    let current = state[`${field}_index`] ?? 0;

    if (fieldConfig.type === 'select') {
        if (ch && /^[a-z]$/i.test(ch)) {
            const matches = fieldConfig.options
                .map((option, index) => ({ option, index }))
                .filter(({ option }) =>
                    option.label
                        .toLowerCase()
                        .startsWith(ch.toLowerCase())
                );

            if (matches.length) {
                const currentMatch = matches.findIndex(
                    ({ index }) => index === current
                );
                const next = matches[(currentMatch + 1) % matches.length];
                current = next.index;
            }
        }

        if (key.name === 'up') {
            current = (current - 1 + fieldConfig.options.length) % fieldConfig.options.length;
        }
        if (key.name === 'down') {
            current = (current + 1) % fieldConfig.options.length;
        }

        state[`${field}_index`] = current;
        state[field] = fieldConfig.options[current].value;
        return state;
    }

    if (!key) return state

    if (
        key.name === 'enter' ||
        key.name === 'return'
    ) {
        return state;
    }

    else if (key.ctrl && key.name === 'left') {
        cur = moveWordLeft(text, cur);
    }

    else if (key.ctrl && key.name === 'right') {
        cur = moveWordRight(text, cur);
    }

    else if (key.name === 'left') {
        cur = Math.max(0, cur - 1)
    }

    else if (key.name === 'right') {
        cur = Math.min(text.length, cur + 1)
    }
    else if (key.name === 'home') {
        cur = moveStart(text, cur);
    }

    else if (key.name === 'end') {
        cur = moveEnd(text, cur);
    }
    else if (key.name === 'backspace' && cur > 0) {
        text = text.slice(0, cur - 1) + text.slice(cur)
        cur--
    }
    else if (typeof ch === 'string' && ch.length > 0 && !key.ctrl && !key.meta && key.name === 'backspace') {
        text = text.slice(0, cur) + ch + text.slice(cur);
        cur += ch.length;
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