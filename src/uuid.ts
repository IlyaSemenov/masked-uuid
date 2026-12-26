const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Reads the 16 bytes of a UUID of any version. */
export function fromUuid(uuid: string) {
  if (!uuidPattern.test(uuid)) {
    throw new TypeError(`Invalid UUID: ${JSON.stringify(uuid)}`)
  }
  return Buffer.from(uuid.replaceAll("-", ""), "hex")
}

/** Writes 16 bytes as a lowercase UUID. */
export function toUuid(bytes: Buffer) {
  return bytes.toString("hex").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5")
}
