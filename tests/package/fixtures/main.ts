import { getUserPath, uuidMasker } from "./user-path.ts"

// All calls share one cipher and one decipher of the runtime, so a second UUID checks that the first one leaves no state in them.
const ids = ["0198c5d4-7e2a-7b3c-8d4e-5f60718293a4", "00000000-0000-0000-0000-000000000000"]
const paths = ids.map(id => getUserPath(id))

console.log(
  JSON.stringify({
    paths,
    ids: paths.map(path => uuidMasker.unmask(path.replace("/users/", ""))),
  }),
)
