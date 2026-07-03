const repository = new Repository(
    db,
    'workspaces',
    [
        'name',
        'description',
        'created_at',
        'updated_at'
    ]
);