# One AES block

A slug must hide the creation time from people who know the UUIDs of some slugs: anyone who registers knows when their own account was created.
It must also be as short as the UUID allows, and the same for the same UUID.

`createUuidMasker` encrypts the 16 bytes of the UUID as one AES-256 block.
A block cipher is a keyed permutation of blocks, which is exactly what the task needs: every slug has one UUID, and known pairs of UUIDs and slugs tell nothing about the others.
ECB is unsafe for messages of several blocks because equal blocks look equal; here a message is always one block, and equal slugs for equal UUIDs are intended.

The alternatives:

- XOR with a fixed pad derived from the secret is a few lines without a cipher and looks sufficient, because one slug alone looks random.
  But one known UUID reveals the whole pad and with it every other UUID, one known creation time reveals all the others, and even without them, UUIDs of the same time share the beginning of their masked bytes.
- XOR of the timestamp with a hash of the random part, as UUIDv47 does with SipHash, gives a valid UUID of version 4.
  But the random part stays readable, and a slug has no use for the UUID format.
- A Feistel network over the 16 bytes, with HMAC as the round function, is also a keyed permutation.
  But it is a cipher of our own to verify, while the runtimes already provide AES.
- Authenticated encryption would reject made-up slugs.
  But a tag makes the slug longer, and an application must look the record up and check access to it anyway.

The cipher, the derivation of the key, and the alphabet are parts of the public contract: changing any of them breaks the published URLs of all users.
