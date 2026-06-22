#!/usr/bin/env node
import blessed from 'blessed';
import axios from 'axios';
import { state } from './state/state.js';
import { renderInput } from './utils/renderInput.js'
import { HTTP_METHODS, HTTP_METHOD_LIST } from './constants/methods.js';
import { createLayout } from './ui/layout.js';
import { createScreen } from './ui/screen.js';
import { updateDisplay } from './ui/render.js';
import { editField } from './handlers/editField.js';
import { makeRequest } from './services/request.js';
import { registerKeypresHandler } from './handlers/keypress.js';

const screen = createScreen();
const elements = createLayout(screen);

const {
    urlBox,
    methodBox,
    headerBox,
    bodyBox,
    output
} = elements;
updateDisplay(screen, elements, state);
registerKeypresHandler(screen, elements, state);
updateDisplay(screen, elements, state);