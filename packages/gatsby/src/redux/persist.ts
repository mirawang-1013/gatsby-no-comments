import path from "path"
import os from "os"
import v8 from "v8"
import {
  existsSync,
  mkdtempSync,
  moveSync, 
  readFileSync,
  removeSync,
  writeFileSync,
  outputFileSync,
} from "fs-extra"
import {
  ICachedReduxState,
  IGatsbyNode,
  IGatsbyPage,
  GatsbyStateKeys,
} from "./types"
import { sync as globSync } from "glob"
import { createContentDigest } from "gatsby-core-utils"
import report from "gatsby-cli/lib/reporter"
import { DeepPartial } from "redux"

const getReduxCacheFolder = (): string =>
  
  path.join(process.cwd(), `.cache/redux`)

const getWorkerSlicesFolder = (): string =>
  
  path.join(process.cwd(), `.cache/worker`)

function reduxSharedFile(dir: string): string {
  return path.join(dir, `redux.rest.state`)
}
function reduxChunkedNodesFilePrefix(dir: string): string {
  return path.join(dir, `redux.node.state_`)
}
function reduxChunkedPagesFilePrefix(dir: string): string {
  return path.join(dir, `redux.page.state_`)
}
function reduxWorkerSlicesPrefix(dir: string): string {
  return path.join(dir, `redux.worker.slices_`)
}

export function readFromCache(
  slices?: Array<GatsbyStateKeys>,
  optionalPrefix: string = ``
): DeepPartial<ICachedReduxState> {
  
  
  
  
  

  let cacheFolder = getReduxCacheFolder()

  if (slices) {
    cacheFolder = getWorkerSlicesFolder()

    return v8.deserialize(
      readFileSync(
        reduxWorkerSlicesPrefix(cacheFolder) +
          `${optionalPrefix}_` +
          createContentDigest(slices)
      )
    )
  }

  const obj: ICachedReduxState = v8.deserialize(
    readFileSync(reduxSharedFile(cacheFolder))
  )

  
  const nodesChunks = globSync(
    reduxChunkedNodesFilePrefix(cacheFolder) + `*`
  ).map(file => v8.deserialize(readFileSync(file)))

  const nodes: Array<[string, IGatsbyNode]> = [].concat(...nodesChunks)

  if (!nodesChunks.length) {
    report.info(
      `Cache exists but contains no nodes. There should be at least some nodes available so it seems the cache was corrupted. Disregarding the cache and proceeding as if there was none.`
    )
    return {} as DeepPartial<ICachedReduxState>
  }

  obj.nodes = new Map(nodes)

  
  const pagesChunks = globSync(
    reduxChunkedPagesFilePrefix(cacheFolder) + `*`
  ).map(file => v8.deserialize(readFileSync(file)))

  const pages: Array<[string, IGatsbyPage]> = [].concat(...pagesChunks)

  obj.pages = new Map(pages)

  return obj
}

export function guessSafeChunkSize(
  values: Array<[string, IGatsbyNode]> | Array<[string, IGatsbyPage]>,
  showMaxSizeWarning: boolean = false
): number {
  
  
  
  
  

  const nodesToTest = 11 
  const valueCount = values.length
  const step = Math.max(1, Math.ceil(valueCount / nodesToTest))
  let maxSize = 0
  for (let i = 0; i < valueCount; i += step) {
    const size = v8.serialize(values[i]).length
    maxSize = Math.max(size, maxSize)
  }

  
  if (showMaxSizeWarning && maxSize > 500000) {
    report.warn(
      `The size of at least one page context chunk exceeded 500kb, which could lead to degraded performance. Consider putting less data in the page context.`
    )
  }

  
  
  
  return Math.floor((1.5 * 1024 * 1024 * 1024) / maxSize)
}

function prepareCacheFolder(
  targetDir: string,
  contents: DeepPartial<ICachedReduxState>
): void {
  
  
  const nodesMap = contents.nodes
  contents.nodes = undefined

  const pagesMap = contents.pages
  contents.pages = undefined

  writeFileSync(reduxSharedFile(targetDir), v8.serialize(contents))

  
  contents.nodes = nodesMap
  contents.pages = pagesMap

  if (nodesMap) {
    if (nodesMap.size === 0) {
      
      
      
      const dummyNode: IGatsbyNode = {
        id: `dummy-node-id`,
        parent: ``,
        children: [],
        internal: {
          type: `DummyNode`,
          contentDigest: `dummy-node`,
          counter: 0,
          owner: ``,
        },
        fields: [],
      }
      nodesMap.set(dummyNode.id, dummyNode)
    }
    
    const values: Array<[string, IGatsbyNode]> = [...nodesMap.entries()]
    const chunkSize = guessSafeChunkSize(values)
    const chunks = Math.ceil(values.length / chunkSize)

    for (let i = 0; i < chunks; ++i) {
      writeFileSync(
        reduxChunkedNodesFilePrefix(targetDir) + i,
        v8.serialize(values.slice(i * chunkSize, i * chunkSize + chunkSize))
      )
    }
  }

  if (pagesMap) {
    
    const values: Array<[string, IGatsbyPage]> = [...pagesMap.entries()]
    const chunkSize = guessSafeChunkSize(values, true)
    const chunks = Math.ceil(values.length / chunkSize)

    for (let i = 0; i < chunks; ++i) {
      writeFileSync(
        reduxChunkedPagesFilePrefix(targetDir) + i,
        v8.serialize(values.slice(i * chunkSize, i * chunkSize + chunkSize))
      )
    }
  }
}

function safelyRenameToBak(cacheFolder: string): string {
  
  
  const tmpSuffix = `.bak`
  let suffixCounter = 0
  let bakName = cacheFolder + tmpSuffix 

  while (existsSync(bakName)) {
    ++suffixCounter
    bakName = cacheFolder + tmpSuffix + suffixCounter
  }
  moveSync(cacheFolder, bakName)

  return bakName
}

export function writeToCache(
  contents: DeepPartial<ICachedReduxState>,
  slices?: Array<GatsbyStateKeys>,
  optionalPrefix: string = ``
): void {
  
  
  
  if (slices) {
    const cacheFolder = getWorkerSlicesFolder()

    outputFileSync(
      reduxWorkerSlicesPrefix(cacheFolder) +
        `${optionalPrefix}_` +
        createContentDigest(slices),
      v8.serialize(contents)
    )
    return
  }

  
  

  const tmpDir = mkdtempSync(path.join(os.tmpdir(), `reduxcache`)) 

  prepareCacheFolder(tmpDir, contents)

  
  
  

  const reduxCacheFolder = getReduxCacheFolder()

  let bakName = ``
  if (existsSync(reduxCacheFolder)) {
    
    bakName = safelyRenameToBak(reduxCacheFolder)
  }

  
  moveSync(tmpDir, reduxCacheFolder)

  
  try {
    if (bakName !== ``) {
      removeSync(bakName)
    }
  } catch (e) {
    report.warn(
      `Non-fatal: Deleting the old cache folder failed, left behind in \`${bakName}\`. Rimraf reported this error: ${e}`
    )
  }
}
