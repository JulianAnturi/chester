import { renderInput } from "../utils/renderInput.js";

export function updateDisplay(screen, elements, state) {

    const { urlBox, methodBox, headerBox, bodyBox, output } = elements;

    urlBox.setContent(
        renderInput(
            state.url,
            state.cursor.url,
            state.focus === 'url',
            'blue'
        )
    );
    urlBox.style.border.fg = state.focus === 'url' ? 'cyan' : 'white';

    methodBox.setContent(
        renderInput(
            state.method,
            state.cursor.method,
            state.focus === 'method',
            'magenta'
        )
    );
    methodBox.style.border.fg = state.focus === 'header' ? 'cyan' : 'white';
    headerBox.setContent(
        renderInput(
            state.headers,
            state.cursor.headers,
            state.focus === 'headers',
            'magenta'
        )
    );
    headerBox.style.border.fg = state.focus === 'header' ? 'cyan' : 'white';

    bodyBox.setContent(
        renderInput(
            state.body,
            state.cursor.body,
            state.focus === 'body',
            'green'
        )
    )
    bodyBox.style.border.fg = state.focus === 'body' ? 'cyan' : 'white';
    screen.render();

}