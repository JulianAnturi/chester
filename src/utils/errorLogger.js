import fs from 'fs';
export const errorLogger = (err,
    // file
) => {

    fs.writeFile('./logs',
        // file + " " + 
        err.toString(), err => {
            if (err) {
                console.error(err);
            }
        });
}