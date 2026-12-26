import { createCipheriv, createDecipheriv, hkdfSync } from "node:crypto"
import { types } from "node:util"

import { fromSlug, toSlug } from "./slug"
import { fromUuid, toUuid } from "./uuid"

// See contributing/decisions/api/masking-without-generation.md.
/** Converts UUIDs to masked slugs and back with one secret. */
export interface UuidMasker {
  /**
   * Converts a UUID to a slug of 22 letters and digits that hides its creation time.
   *
   * The same UUID always gives the same slug.
   *
   * @throws {TypeError} If `uuid` is not a UUID in the hyphenated form.
   */
  mask: (uuid: string) => string

  /**
   * Converts a slug back to its UUID, in lowercase.
   *
   * Returns `null` if the string cannot be a slug, such as one of a wrong length.
   * A made-up slug or a slug of another secret can give a UUID that was never masked.
   */
  unmask: (slug: string) => string | null
}

const minSecretBytes = 16

/**
 * Creates a masker that converts UUIDs to slugs and back.
 *
 * @param secret A random secret of at least 16 bytes; a string is used as its UTF-8 bytes.
 * Changing it changes every slug.
 * @throws {TypeError} If the secret is neither a string nor a `Uint8Array`, such as a missing environment variable.
 * @throws {RangeError} If the secret is too short.
 */
export function createUuidMasker(secret: string | Uint8Array): UuidMasker {
  const key = deriveKey(secret)

  // A UUID is exactly one AES block, so ECB has no repeated blocks to reveal, and equal UUIDs must give equal slugs.
  // See contributing/decisions/masking/one-aes-block.md.
  //
  // Without padding, ECB keeps no state between blocks, and `update` returns each whole block at once, so all calls share one cipher and one decipher.
  // The calls are synchronous: see contributing/decisions/api/synchronous-node-crypto.md.
  const cipher = createCipheriv("aes-256-ecb", key, null).setAutoPadding(false)
  const decipher = createDecipheriv("aes-256-ecb", key, null).setAutoPadding(false)

  return {
    mask: uuid => toSlug(cipher.update(fromUuid(uuid))),
    unmask: slug => {
      const block = fromSlug(slug)
      return block && toUuid(decipher.update(block))
    },
  }
}

/** Derives the AES-256 key from the secret; any change to it changes the slugs of all users. */
function deriveKey(secret: string | Uint8Array) {
  // An ArrayBuffer has no `length`, so it would pass the check of the length below, however short it is.
  if (typeof secret !== "string" && !types.isUint8Array(secret)) {
    throw new TypeError("The secret must be a string or a Uint8Array")
  }
  const bytes = typeof secret === "string" ? Buffer.from(secret, "utf8") : secret
  if (bytes.length < minSecretBytes) {
    throw new RangeError(
      `The secret must have at least ${minSecretBytes} bytes, got ${bytes.length}`,
    )
  }
  // The label makes the key independent of other uses of the same secret, such as signing sessions.
  return new Uint8Array(hkdfSync("sha256", bytes, "", "masked-uuid", 32))
}
