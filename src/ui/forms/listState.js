export default function ListState(records) {
    return {
        focus: 0,
        getCurrent() {
            return records[this.focus];
        }
    };

}
