export default function ListState(
    records
) {

    const state = {
        focus: 0,
    };

    for (const record of records) {

        const value = [record.id]
        state[record.id] = value;

    }
    return state;
}
