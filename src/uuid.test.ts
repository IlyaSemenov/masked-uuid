import { describe, expect, it } from "bun:test"

import { fromUuid, toUuid } from "./uuid"

const uuid = "0198c5d4-7e2a-7b3c-8d4e-5f60718293a4"
const hex = "0198c5d47e2a7b3c8d4e5f60718293a4"

describe("fromUuid", () => {
  it("reads the bytes of a UUID in any case", () => {
    expect(fromUuid(uuid).toString("hex")).toBe(hex)
    expect(fromUuid(uuid.toUpperCase()).toString("hex")).toBe(hex)
  })

  it.each([
    ["an empty string", ""],
    ["a UUID without hyphens", hex],
    ["a UUID in braces", `{${uuid}}`],
    ["a trailing line break", `${uuid}\n`],
    ["a character that is not hexadecimal", uuid.replace("a", "g")],
  ])("throws for %s", (_, value) => {
    expect(() => fromUuid(value)).toThrow(TypeError)
  })
})

describe("toUuid", () => {
  it("writes bytes as a lowercase UUID", () => {
    expect(toUuid(Buffer.from(hex, "hex"))).toBe(uuid)
  })
})
