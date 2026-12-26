// Uses the modules of the consumer through their emitted declarations; each checked call stays on one line, where every version of TypeScript reports its error.

import { getUserPath, uuidMasker } from "../declarations/user-path.js"

const path: string = getUserPath("0198c5d4-7e2a-7b3c-8d4e-5f60718293a4")
void path

const id: string | null = uuidMasker.unmask("favicon.ico")
void id

// @ts-expect-error The result can be null.
getUserPath(uuidMasker.unmask("favicon.ico"))
