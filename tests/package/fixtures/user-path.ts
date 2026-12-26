import { createUuidMasker } from "masked-uuid"

export const uuidMasker = createUuidMasker("an example secret, not for production")

export function getUserPath(id: string) {
  return `/users/${uuidMasker.mask(id)}`
}
