import test, { describe } from 'node:test';
import assert from 'node:assert'

import { renderInput } from '../../src/utils/renderInput.js'
describe('renderInput', () => {

    test('renders unfocused input', () => {
        const result =
            renderInput('hello', 0, false, 'blue');

        assert.equal(
            result, '{blue-fg}hello{/}'
        )
    });
});