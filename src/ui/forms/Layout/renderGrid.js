import blessed from 'blessed';

/**
 * Render a generic 12-column grid.
 *
 * The grid itself knows nothing about forms or fields.
 * It only knows how to position components.
 *
 * @param {Object} parent
 * @param {Object} options
 * @param {number} options.columns
 * @param {number} options.gap
 * @param {Array} options.children
 *
 * Each child can define:
 *
 * {
 *     row: 0,
 *     col: 0,
 *     colSpan: 12,
 *     rowSpan: 1,
 *     render: (parent) => {}
 * }
 */


export default function renderGrid(
    parent,
    options = {}
) {

    const {
        columns = 12,
        rows = 1,
        gap = 0,
        areas = {},
        children = []
    } = options;

    const grid = blessed.box({
        parent,

        top: 0,
        left: 0,

        width: '100%',
        height: '100%'
    });

    /*
     * GRID BY AREAS
     *
     * Used by views:
     *
     * {
     *     areas: {
     *         form: {...},
     *         response: {...}
     *     }
     * }
     */
    Object.entries(areas).forEach(
        ([name, area]) => {

            const {
                row = 0,
                col = 0,
                colSpan = 1,
                rowSpan = 1
            } = area;

            const left =
                (col / columns) * 100;

            const width =
                (colSpan / columns) * 100;

            const top =
                (row / rows) * 100;

            const height =
                (rowSpan / rows) * 100;

            grid[name] =
                blessed.box({
                    parent: grid,

                    top: `${top}%`,
                    left: `${left}%`,

                    width: `${width}%`,
                    height: `${height}%`
                });
        }
    );


    /*
     * GRID BY CHILDREN
     *
     * Used by renderForm:
     *
     * {
     *     children: [...]
     * }
     */
    if (children.length > 0) {

        const maxRow =
            Math.max(
                ...children.map(
                    child =>
                        (child.row ?? 0) +
                        (child.rowSpan ?? 1)
                )
            );

        const totalRows =
            rows > 1
                ? rows
                : maxRow;

        const rowHeight =
            100 / totalRows;

        children.forEach(child => {

            if (
                typeof child.render !==
                'function'
            ) {
                return;
            }

            const {
                row = 0,
                col = 0,
                colSpan = 1,
                rowSpan = 1
            } = child;

            const left =
                (col / columns) * 100;

            const width =
                (colSpan / columns) * 100;

            const top =
                row * rowHeight;

            const height =
                rowSpan * rowHeight;

            const cell =
                blessed.box({
                    parent: grid,

                    top: `${top}%`,
                    left: `${left}%`,

                    width: `${width}%`,
                    height: `${height}%`
                });

            child.render(cell);
        });
    }

    return grid;
}