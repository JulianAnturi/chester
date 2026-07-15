export default function (args, app) {
    const collections = app.repositories.collections.findAll();
    console.table(collections);

}