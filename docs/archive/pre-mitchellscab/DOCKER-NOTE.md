# Local Postgres (dev)

MitchellsCAB local database via Docker.

```bash
docker compose up -d
```

Connection (matches `.env.example` style direct URL for local):

```
postgresql://mitchellscab:mitchellscab@localhost:5433/mitchellscab
```

## Migrating from old volume names

Earlier compose files used `smartinventory` / `smart_inventory_os`. If you still have that volume and need a clean MitchellsCAB DB:

```bash
docker compose down
docker volume rm "spazashopOS_postgres_data" 2>/dev/null || true
# volume name may vary — check: docker volume ls | grep postgres
docker compose up -d
npm run db:push
npm run db:seed
```

Or point `DATABASE_URL` at Supabase instead of local Docker.
