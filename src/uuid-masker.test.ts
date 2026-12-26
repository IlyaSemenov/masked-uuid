import { describe, expect, it } from "bun:test"
import { createHash } from "node:crypto"

import { createUuidMasker } from "./uuid-masker"

const secret = "an example secret, not for production"
const uuid = "0198c5d4-7e2a-7b3c-8d4e-5f60718293a4"

/** Creates a UUID that looks random and is the same on every run. */
function createSampleUuid(seed: number) {
  const hex = createHash("sha256").update(`sample ${seed}`).digest("hex")
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}

describe("mask and unmask", () => {
  const { mask, unmask } = createUuidMasker(secret)

  it("restores any UUID from a slug of 22 letters and digits", () => {
    const slugs = new Set<string>()
    for (let seed = 0; seed < 1000; seed++) {
      const sample = createSampleUuid(seed)
      const slug = mask(sample)
      expect(slug, `seed ${seed}`).toMatch(/^[0-9A-Za-z]{22}$/)
      expect(unmask(slug), `seed ${seed}`).toBe(sample)
      slugs.add(slug)
    }
    expect(slugs.size).toBe(1000)
  })

  // Slugs live in published URLs: never update these values.
  it.each([
    [uuid, "36MXeLdTmwLk96OI1qqhBR"],
    ["00000000-0000-0000-0000-000000000000", "3jGmtqaRy7bnMrhagXAUQU"],
    ["ffffffff-ffff-ffff-ffff-ffffffffffff", "0qTIAA4s6MPrBJZBm4UoXh"],
  ])("keeps the slug of %s", (value, slug) => {
    expect(mask(value)).toBe(slug)
  })

  it("gives the same slug for the same UUID in any case", () => {
    expect(mask(uuid.toUpperCase())).toBe(mask(uuid))
    expect(unmask(mask(uuid.toUpperCase()))).toBe(uuid)
  })

  it("gives unrelated slugs for UUIDs created in the same millisecond", () => {
    // Without mixing, only the last digits would differ.
    const slug1 = mask("0198c5d4-7e2a-7b3c-8d4e-5f60718293a4")
    const slug2 = mask("0198c5d4-7e2a-7b3c-8d4e-5f60718293a5")
    const equalDigits = [...slug1].filter((digit, index) => digit === slug2[index])
    expect(equalDigits.length).toBeLessThan(5)
  })

  it("throws for an invalid UUID", () => {
    expect(() => mask("42")).toThrow(new TypeError('Invalid UUID: "42"'))
  })

  it("returns null for a string that is not a slug", () => {
    expect(unmask("favicon.ico")).toBeNull()
    expect(unmask(uuid)).toBeNull()
  })

  it("keeps working after an invalid UUID or slug", () => {
    expect(() => mask("42")).toThrow()
    unmask("42")
    expect(unmask(mask(uuid))).toBe(uuid)
  })
})

describe("secret", () => {
  it("accepts a string as its UTF-8 bytes", () => {
    const text = "секрет для примера"
    expect(createUuidMasker(new TextEncoder().encode(text)).mask(uuid)).toBe(
      createUuidMasker(text).mask(uuid),
    )
  })

  it("determines the slugs", () => {
    const slug = createUuidMasker(secret).mask(uuid)
    const other = createUuidMasker(`${secret}!`)
    expect(other.mask(uuid)).not.toBe(slug)
    expect(other.unmask(slug)).not.toBe(uuid)
  })

  it("must have at least 16 bytes", () => {
    expect(() => createUuidMasker("x".repeat(15))).toThrow(
      new RangeError("The secret must have at least 16 bytes, got 15"),
    )
    expect(() => createUuidMasker(new Uint8Array(15))).toThrow(RangeError)
    expect(() => createUuidMasker("x".repeat(16))).not.toThrow()
  })

  it.each([
    ["undefined", undefined],
    ["an ArrayBuffer", new ArrayBuffer(32)],
  ])("cannot be %s", (_, value) => {
    // @ts-expect-error JavaScript callers can pass values outside of the declared type.
    expect(() => createUuidMasker(value)).toThrow(
      new TypeError("The secret must be a string or a Uint8Array"),
    )
  })
})
