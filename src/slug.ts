const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
const base = BigInt(alphabet.length)

/** The number of base62 digits that fit any 16 bytes. */
const slugLength = 22

const slugPattern = /^[0-9A-Za-z]{22}$/

/** Writes 16 bytes as a big-endian base62 number, padded with zeros to 22 digits. */
export function toSlug(bytes: Buffer) {
  let value = BigInt(`0x${bytes.toString("hex")}`)
  let slug = ""
  while (slug.length < slugLength) {
    slug = alphabet.charAt(Number(value % base)) + slug
    value /= base
  }
  return slug
}

/** Reads the 16 bytes of a slug, or returns `null` for a string that `toSlug` never returns. */
export function fromSlug(slug: string) {
  if (!slugPattern.test(slug)) {
    return null
  }
  let value = 0n
  for (const digit of slug) {
    value = value * base + BigInt(alphabet.indexOf(digit))
  }
  // 22 digits hold more than 16 bytes: without this check, the excess would be lost, and several slugs would give one UUID.
  if (value >> 128n) {
    return null
  }
  return Buffer.from(value.toString(16).padStart(32, "0"), "hex")
}
