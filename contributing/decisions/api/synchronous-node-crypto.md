# Synchronous calls with node:crypto

Slugs are made where applications build URLs, such as in templates, serializers, and `map` callbacks, which are synchronous.
`mask` and `unmask` are synchronous too and use `node:crypto`:

```ts
const urls = users.map(user => `/users/${mask(user.id)}`)
```

The alternatives:

- WebCrypto needs no `node:crypto`, so the package would also run where it is missing.
  But its encryption and decryption return promises, and it has no mode for a single block, so AES-CBC with a zero vector and a cut-off padding block would have to stand in for it.
- AES in JavaScript, such as `@noble/ciphers`, is synchronous and runs everywhere.
  But it adds a dependency, and its use in browsers has no purpose here, because the secret must stay on the server.

Revisit the choice when users need a runtime without `node:crypto`.
