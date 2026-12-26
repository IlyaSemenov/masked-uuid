# Decisions

## Masking

- [One AES block](decisions/masking/one-aes-block.md): the UUID is encrypted as a single AES block, rather than combined with a fixed pad, masked only in its timestamp, or authenticated.

## API

- [Masking without generation](decisions/api/masking-without-generation.md): the package only converts existing UUIDs, without generating them, shortening them without a secret, or reading their creation time.
- [Synchronous calls with node:crypto](decisions/api/synchronous-node-crypto.md): `mask` and `unmask` use the synchronous AES of the runtime, rather than WebCrypto, which returns promises, or an implementation of AES in JavaScript.

## Testing

- [Package tests on the sources](decisions/testing/package-tests-on-sources.md): the tests resolve the package name to `src/`, and a package test of its own checks the packed package as a consumer installs it, rather than running every test on the built package.
