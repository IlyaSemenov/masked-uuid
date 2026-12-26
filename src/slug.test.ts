import { describe, expect, it } from "bun:test"

import { fromSlug, toSlug } from "./slug"

// Slugs live in published URLs: never update these values.
const samples = [
  { hex: "00000000000000000000000000000000", slug: "0000000000000000000000" },
  { hex: "0000000000000000000000000000003d", slug: "000000000000000000000z" },
  { hex: "0000000000000000000000000000003e", slug: "0000000000000000000010" },
  { hex: "ffffffffffffffffffffffffffffffff", slug: "7n42DGM5Tflk9n8mt7Fhc7" },
  // Every digit in the order of the alphabet.
  { hex: "000242b0bc87ec4872b769ccb9b5d38e", slug: "00123456789ABCDEFGHIJK" },
  { hex: "0b51f91020ad42ce7a7fd33a008d6ed5", slug: "0LMNOPQRSTUVWXYZabcdef" },
  { hex: "005d72504013e9b2e953bee9ec81a131", slug: "00ghijklmnopqrstuvwxyz" },
]

describe("toSlug", () => {
  it.each(samples)("writes $hex as $slug", ({ hex, slug }) => {
    expect(toSlug(Buffer.from(hex, "hex"))).toBe(slug)
  })
})

describe("fromSlug", () => {
  it.each(samples)("reads $slug as $hex", ({ hex, slug }) => {
    expect(fromSlug(slug)?.toString("hex")).toBe(hex)
  })

  it.each([
    ["an empty string", ""],
    ["a short string", "0".repeat(21)],
    ["a long string", "0".repeat(23)],
    ["a character outside of the alphabet", `${"0".repeat(21)}-`],
    ["a trailing line break", `${"0".repeat(22)}\n`],
    ["the first number that exceeds 16 bytes", "7n42DGM5Tflk9n8mt7Fhc8"],
    ["the largest number with 22 digits", "z".repeat(22)],
  ])("returns null for %s", (_, slug) => {
    expect(fromSlug(slug)).toBeNull()
  })
})
