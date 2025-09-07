import { createTestWorker, GatsbyTestWorkerPool } from "./test-helpers"
import { store } from "../../../redux"
import * as path from "path"
import { compileGatsbyFiles } from "../../parcel/compile-gatsby-files"

let worker: GatsbyTestWorkerPool | undefined

beforeEach(() => {
  store.dispatch({ type: `DELETE_CACHE` })
})

afterEach(async () => {
  if (worker) {
    await Promise.all(worker.end())
    worker = undefined
  }
})

it(`can load config and execute node API in worker`, async () => {
  worker = createTestWorker()

  const siteDirectory = path.join(__dirname, `fixtures`, `sample-site`)
  await compileGatsbyFiles(siteDirectory)

  
  await Promise.all(
    worker.all.loadConfigAndPlugins({
      siteDirectory,
    })
  )

  
  await Promise.all(worker.all.runAPI(`createSchemaCustomization`))

  
  expect(await worker.single.getAPIRunResult()).toEqual(`foo`)
})
