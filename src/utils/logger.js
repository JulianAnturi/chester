import fs from 'fs';
import path from 'path';

const logFile = path.resolve('debug.log');

export default function logger(file, message) {

    const fileName = path.basename(file);

    let output;

    if (typeof message === 'string') {
        output = message;
    } else {
        try {
            output = JSON.stringify(message, null, 2);
        } catch {
            output = String(message);
        }
    }

    fs.appendFileSync(
        logFile,
        `${fileName}: ${output}\n\n`,
        'utf8'
    );
}