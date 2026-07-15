export default async function (args, app) {
    const requests = app.repositories.requests.findAll();
    console.table(requests);
}