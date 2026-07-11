import { test, describe } from 'node:test'
import assert from 'node:assert'
import { editField } from '../../src/handlers/editField.js';

describe('editField', () => {

    test('insterts a character at cursor position', () => {
        const state = {
            url: 'abc',
            cursor: {
                url: 1
            }
        }

        editField(state, 'url', 'X', { ctrl: false, meta: false });
        assert.equal(state.url, 'aXbc')
        assert.equal(state.cursor.url, 2)
    });


    test('moves cursor left', () => {
        const state = {
            url: 'hello',
            cursor: {
                url: 3
            }
        }

        editField(state, 'url', null, { name: 'left' });

        assert.equal(state.cursor.url, 2);
    });

    test('removes character with backspace', () => {
        const state = {
            url: 'hello',
            cursor: {
                url: 3,
            }
        }

        editField(state, 'url', null, { name: 'backspace' });
        assert.equal(state.url, 'helo');
        assert.equal(state.cursor.url, 2);
    });

    test('backspace does nothing when cursor is at start', () => {
        const state = {
            url: '',
            cursor: {
                url: 0,
            }
        }

        editField(state, 'url', null, { name: 'backspace' });
        assert.equal(state.url, '');
        assert.equal(state.cursor.url, 0);
    });

    test('cursor does not move left below zero', () => {
        const state = {
            url: '',
            cursor: {
                url: 0,
            }
        }
        editField(state, 'url', null, { name: 'left' });
        assert.equal(state.cursor.url, 0);
    });

    test('cursor does not move right at the end of text', () => {
        const state = {
            url: 'hello',
            cursor: {
                url: 5
            }
        }
        editField(state, 'url', null, { name: 'delete' })
        assert.equal(state.cursor.url, 5);
        assert.equal(state.url, 'hello');

    })

    test('cursor doees not move past text lenght', () => {
        const state = {
            url: 'hello',
            cursor: {
                url: 5
            }
        }

        editField(state, 'url', null, { name: 'right' });
        assert.equal(state.cursor.url, 5);
    })
});