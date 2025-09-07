const path = require(`path`)
const execa = require(`execa`)
const mod = require("module")
const fs = require(`fs-extra`)

jest.setTimeout(100000)

const rootPath = path.resolve(__dirname, "../")

describe(`Lmdb regeneration`, () => {
  test(`gatbsy build detects lmdb setup built from source and installs pre-buit package`, async () => {
    const lmdbNodeModulesPath = path.resolve(rootPath, "node_modules", "lmdb")
    
    const pathsToRemove = [
      path.resolve(rootPath, "node_modules", "@lmdb"),
      path.resolve(rootPath, "node_modules", "gatsby", "node_modules", "@lmdb"),
    ]
    for (let path of pathsToRemove) {
      fs.rmSync(path, { force: true, recursive: true })
    }
    
    
    const builtFromSource = fs.existsSync(
      path.resolve(lmdbNodeModulesPath, "build", "Release", "lmdb.node")
    )
    expect(builtFromSource).toEqual(true)

    const options = {
      stderr: `inherit`,
      stdout: `inherit`,
      cwd: rootPath,
    }
    const gatsbyBin = path.resolve(rootPath, `node_modules`, `gatsby`, `cli.js`)
    await execa(gatsbyBin, [`build`], options)

    
    const lmdbPackage = `@lmdb/lmdb-${process.platform}-${process.arch}`

    
    const lmdbRequire = mod.createRequire(
      path.resolve(
        rootPath,
        ".cache",
        "internal-packages",
        `${process.platform}-${process.arch}`,
        "package.json"
      )
    )
    expect(() => {
      lmdbRequire.resolve(lmdbPackage)
    }).not.toThrow()

    
    const binaryBuiltFromSource = path.resolve(
      rootPath,
      ".cache",
      "query-engine",
      "assets",
      "build",
      "Release",
      "lmdb.node"
    )
    expect(fs.existsSync(binaryBuiltFromSource)).toEqual(false)
  })
})
