# Masking without generation

Applications already have UUIDs: the database or the ORM creates them with the records.
The package only converts them to slugs and back:

```ts
mask(user.id)
```

The alternatives:

- A function that generates a UUIDv7 and returns its slug is one call for a new ID.
  But the application needs the UUID itself for the database, and PostgreSQL, Bun, and the `uuid` package already generate UUIDv7.
- Slugs without a secret would shorten UUIDs that need no masking.
  But they look the same as masked ones, so a mix-up would silently expose the creation time.
- Returning the creation time from `unmask` would save parsing the UUID.
  But only some versions of UUID contain it, so the result would depend on the version.
