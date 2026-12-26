// Runs the examples of README.md in its order: change them together.

import { expect, test } from "bun:test"

import { createUuidMasker } from "masked-uuid"

const { mask, unmask } = createUuidMasker("an example secret, not for production")

test("introduction", () => {
  const slug = mask("0198c5d4-7e2a-7b3c-8d4e-5f60718293a4")

  expect(slug).toBe("36MXeLdTmwLk96OI1qqhBR")
  expect(unmask(slug)).toBe("0198c5d4-7e2a-7b3c-8d4e-5f60718293a4")
})

test("Read a slug from a URL", () => {
  expect(unmask("favicon.ico")).toBeNull()
})
