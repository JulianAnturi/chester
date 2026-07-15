import { moveWordLeft, moveWordRight, moveStart, moveEnd } from "../utils/cursorMovement.js";

export default function editField(state, fieldConfig, ch, key) {

    let field = fieldConfig.name ? fieldConfig.name : fieldConfig;
    let text = state[field] || ''
    let cur = state.cursor[field] || 0

    if (fieldConfig.type === 'select') {
        let current = state[field] ?? 0;

        if (key.name === 'up') {
            current = (current - 1 + fieldConfig.options.length) % fieldConfig.options.length;
        }
        if (key.name === 'down') {
            current = (current + 1) % fieldConfig.options.length;
        }

        state[field] = current;
        return state;
    }

    if (!key) return state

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