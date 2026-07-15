import { HTTP_METHOD_LIST } from "../../../constants/methods.js";
import HttpClient from "../../../services/requestService/HttpClient.js";
import { updateDisplay } from "../../../ui/render.js";
import editField from "../../editField.js";

export async function defaultKeypress(ch, key, state, screen, elements) {

    //exit
    if (key.name === 'escape' || (key.ctrl && key.name === 'c')) {
        process.exit(0);
    }

    //jump between inputs
    if (key.name === key.ctrl && key.name === 'tab') {
        const order = ['url', 'method', 'headers', 'body'];

        state.focus = order[(order.indexOf(state.focus) - 1) % order.length]

        return updateDisplay(screen, elements, state);
    }
    //jump between inputs
    if (key.name === 'tab') {
        const order = ['url', 'method', 'headers', 'body'];

        state.focus = order[(order.indexOf(state.focus) + 1) % order.length]

        return updateDisplay(screen, elements, state);
    }
    //send request
    if (key.name === 'enter') {
        state.loading = true;

        elements.output.setContent('{yellow-fg}Waiting for response... {/}')
        screen.render()
        const makeRequest = new HttpClient();
        const result = await makeRequest.makeRequest(state);

        state.loading = false;
        if (!result.ok) {
            elements.output.setContent(`{red-fg}Error: ${result.error}{/}`)
            return updateDisplay(screen, elements, state);
        }
        elements.output.setContent(
            `{green-fg}Status: ${result.status} ${result.statusText}{/} | ${result.time}ms\n` +
            `{gray-fg}---------------------------{/}\n` +
            JSON.stringify(result.data, null, 2)
        )
        return updateDisplay(screen, elements, state);
    }

    if (state.loading) return

    if (['url', 'headers', 'body'].includes(state.focus)) {
        editField(state, state.focus, ch, key)
        return updateDisplay(screen, elements, state);
    }
    //change method
    if (state.focus === 'method') {
        let i = HTTP_METHOD_LIST.indexOf(state.method)

        if (key.name === 'up' || key.name === 'right') {
            i = (i + 1) % HTTP_METHOD_LIST.length
        }

        if (key.name === 'down' || key.name === 'left') {
            i = (i - 1 + HTTP_METHOD_LIST.length) % HTTP_METHOD_LIST.length
        }

        state.method = HTTP_METHOD_LIST[i]

        return updateDisplay(screen, elements, state);
    }
}