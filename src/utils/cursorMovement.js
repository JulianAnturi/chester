export function moveWordRight(text, cursor) {
    let pos = cursor;

    while (
        pos < text.length && /\w/.test(text[pos])
    ) {
        pos++
    }

    while (

        pos < text.length && !/\w/.test(text[pos])
    ) {
        pos++
    }
    return pos;
}

export function moveWordLeft(text, cursor){
    let pos = cursor

    while (
        pos > 0 && /\w/.test(text[pos])
    ){
        pos--;
    }

    while (
        pos > 0 && !/\w/.test(text[pos])
    ){
        pos--
    }
    return pos;
}